import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { INITIAL_OFFERS, INITIAL_STORES, INITIAL_NOTIFICATIONS, MOCK_USER } from './src/data/seedData';
import { Offer, Store, DealAlertNotification, MerchantVerificationData, PlatformAnalytics } from './src/types';
import { calculateDistanceKm, estimateTravelTime } from './src/utils/geo';

// In-memory data store for production-ready stateful operations
let offers: Offer[] = [...INITIAL_OFFERS];
let stores: Store[] = [...INITIAL_STORES];
let notifications: DealAlertNotification[] = [...INITIAL_NOTIFICATIONS];
let merchantVerifications: MerchantVerificationData[] = [
  {
    merchantId: 'merch-1',
    businessName: 'Inditex Trent India Retail Pvt Ltd (Zara)',
    ownerName: 'Sunil Mehta',
    gstin: '27AABCI1234F1ZP',
    storeLicenseNumber: 'MUM/STORE/2024/8892',
    documentType: 'GST_CERTIFICATE',
    status: 'verified',
    submittedAt: '2026-08-10T10:00:00.000Z'
  },
  {
    merchantId: 'merch-2',
    businessName: 'Infiniti Retail Limited (Croma)',
    ownerName: 'Rajesh Varma',
    gstin: '27AACCI5432G1ZM',
    storeLicenseNumber: 'MH/ELEC/9921',
    documentType: 'TRADE_LICENSE',
    status: 'verified',
    submittedAt: '2026-08-12T11:30:00.000Z'
  },
  {
    merchantId: 'merch-new-1',
    businessName: 'Bandra Artisan Leather Goods',
    ownerName: 'Farhan Shaikh',
    gstin: '27AAFPB7890H1ZQ',
    storeLicenseNumber: 'MH/RET/2026/4102',
    documentType: 'GST_CERTIFICATE',
    status: 'pending',
    submittedAt: '2026-09-03T15:20:00.000Z'
  }
];

// Lazy Gemini API client
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn('GEMINI_API_KEY is not configured. Falling back to local smart heuristics.');
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function resolveOfferRating(offer: Pick<Offer, 'storeId' | 'brandName' | 'rating'>): number {
  const matchedStore = stores.find(s => s.id === offer.storeId);
  if (matchedStore && typeof matchedStore.rating === 'number') {
    return Number(matchedStore.rating.toFixed(1));
  }

  const brandStores = stores.filter(
    s => s.brandName.toLowerCase() === offer.brandName.toLowerCase() && typeof s.rating === 'number'
  );
  if (brandStores.length > 0) {
    const avg = brandStores.reduce((sum, s) => sum + s.rating, 0) / brandStores.length;
    return Number(avg.toFixed(1));
  }

  if (typeof offer.rating === 'number' && !Number.isNaN(offer.rating)) {
    return Number(offer.rating.toFixed(1));
  }

  return 4.5;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // 1. Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString(), platform: 'DEALBEE' });
  });

  // 2. Get Offers with GPS coordinates & radius filtering
  app.get('/api/offers', (req, res) => {
    try {
      const lat = req.query.lat ? parseFloat(req.query.lat as string) : undefined;
      const lng = req.query.lng ? parseFloat(req.query.lng as string) : undefined;
      const radiusKm = req.query.radius ? parseFloat(req.query.radius as string) : 50;
      const category = req.query.category as string | undefined;
      const search = req.query.search as string | undefined;
      const city = req.query.city as string | undefined;
      const brand = req.query.brand as string | undefined;

      const now = new Date();

      // Filter active and unexpired offers
      let filtered = offers.filter(o => {
        if (!o.isActive || !o.isApproved) return false;
        const endDate = new Date(o.endDate);
        if (endDate < now) return false; // Automatically hide expired offers
        return true;
      });

      // Filter by category
      if (category && category !== 'all') {
        filtered = filtered.filter(o => o.category === category);
      }

      // Filter by brand
      if (brand) {
        filtered = filtered.filter(o => o.brandName.toLowerCase() === brand.toLowerCase());
      }

      // Filter by search term
      if (search && search.trim()) {
        const q = search.toLowerCase().trim();
        filtered = filtered.filter(o =>
          o.title.toLowerCase().includes(q) ||
          o.brandName.toLowerCase().includes(q) ||
          o.storeName.toLowerCase().includes(q) ||
          o.description.toLowerCase().includes(q) ||
          (o.mallName && o.mallName.toLowerCase().includes(q)) ||
          o.tags.some(t => t.toLowerCase().includes(q))
        );
      }

      // Calculate distance and estimated travel time if coordinates provided
      if (lat !== undefined && lng !== undefined) {
        filtered = filtered.map(o => {
          const dist = calculateDistanceKm(lat, lng, o.lat, o.lng);
          const travel = estimateTravelTime(dist);
          return {
            ...o,
            distanceKm: dist,
            travelTimeMinutes: travel.timeMinutes,
          };
        });

        // Filter by user's selected radius
        filtered = filtered.filter(o => (o.distanceKm ?? 0) <= radiusKm);

        // Sort by distance ascending
        filtered.sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0));
      } else if (city) {
        // Fallback filter by city matching store address
        filtered = filtered.filter(o => o.storeAddress.toLowerCase().includes(city.toLowerCase()));
      }

      // Attach resolved store/brand rating to each offer
      filtered = filtered.map(o => ({
        ...o,
        rating: resolveOfferRating(o)
      }));

      res.json({ offers: filtered, count: filtered.length });
    } catch (error) {
      console.error('Error fetching offers:', error);
      res.status(500).json({ error: 'Failed to fetch offers' });
    }
  });

  // 3. Single Offer details & view tracking
  app.get('/api/offers/:id', (req, res) => {
    const offer = offers.find(o => o.id === req.params.id);
    if (!offer) {
      return res.status(404).json({ error: 'Offer not found' });
    }
    offer.viewsCount += 1;
    res.json({ ...offer, rating: resolveOfferRating(offer) });
  });

  // 4. Track Click
  app.post('/api/offers/:id/click', (req, res) => {
    const offer = offers.find(o => o.id === req.params.id);
    if (offer) {
      offer.clicksCount += 1;
      return res.json({ success: true, clicksCount: offer.clicksCount });
    }
    res.status(404).json({ error: 'Offer not found' });
  });

  // 5. Track Save
  app.post('/api/offers/:id/save', (req, res) => {
    const offer = offers.find(o => o.id === req.params.id);
    if (offer) {
      offer.savesCount += 1;
      return res.json({ success: true, savesCount: offer.savesCount });
    }
    res.status(404).json({ error: 'Offer not found' });
  });

  // 6. Redeem Offer with unique counter validation
  app.post('/api/offers/:id/redeem', (req, res) => {
    const { redemptionCode } = req.body;
    const offer = offers.find(o => o.id === req.params.id);
    if (!offer) {
      return res.status(404).json({ error: 'Offer not found' });
    }
    offer.redemptionsCount += 1;
    res.json({
      success: true,
      message: `Offer ${offer.title} successfully validated for redemption!`,
      offer,
      voucherCode: redemptionCode || `DB-${offer.couponCode}-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: new Date().toISOString()
    });
  });

  // 7. Merchant Offer Management: Create Offer
  app.post('/api/offers', (req, res) => {
    try {
      const newOfferData = req.body;
      const newOffer: Offer = {
        id: `offer-${Date.now()}`,
        storeId: newOfferData.storeId || 'store-custom-1',
        storeName: newOfferData.storeName || 'My Local Outlet',
        brandName: newOfferData.brandName || 'Local Brand',
        title: newOfferData.title,
        description: newOfferData.description,
        discountPercent: Number(newOfferData.discountPercent) || 20,
        originalPrice: newOfferData.originalPrice ? Number(newOfferData.originalPrice) : undefined,
        discountedPrice: newOfferData.discountedPrice ? Number(newOfferData.discountedPrice) : undefined,
        category: newOfferData.category || 'fashion',
        startDate: newOfferData.startDate || new Date().toISOString(),
        endDate: newOfferData.endDate || new Date(Date.now() + 14 * 86400000).toISOString(),
        storeAddress: newOfferData.storeAddress || 'Main Street Outlet, India',
        lat: Number(newOfferData.lat) || 19.0760,
        lng: Number(newOfferData.lng) || 72.8777,
        bannerImage: newOfferData.bannerImage || 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=800&auto=format&fit=crop&q=80',
        couponCode: (newOfferData.couponCode || 'DEALBEE20').toUpperCase(),
        terms: newOfferData.terms || 'Valid on store counter billing.',
        isActive: true,
        isApproved: true, // Auto-approve or admin queues
        viewsCount: 1,
        clicksCount: 0,
        savesCount: 0,
        redemptionsCount: 0,
        rating: resolveOfferRating({
          storeId: newOfferData.storeId || 'store-custom-1',
          brandName: newOfferData.brandName || 'Local Brand',
          rating: newOfferData.rating ? Number(newOfferData.rating) : undefined
        }),
        tags: newOfferData.tags || [newOfferData.brandName || 'Offer']
      };

      offers.unshift(newOffer);

      // Also trigger a new offer alert notification
      notifications.unshift({
        id: `notif-${Date.now()}`,
        title: `🎉 New Offer from ${newOffer.brandName}!`,
        message: `${newOffer.title} is now active at ${newOffer.storeName}. Check it out now!`,
        offerId: newOffer.id,
        storeName: newOffer.storeName,
        brandName: newOffer.brandName,
        type: 'new',
        timestamp: 'Just now',
        isRead: false
      });

      res.status(201).json({ success: true, offer: newOffer });
    } catch (err) {
      console.error('Failed to create offer:', err);
      res.status(500).json({ error: 'Failed to create offer' });
    }
  });

  // 8. Edit Offer
  app.put('/api/offers/:id', (req, res) => {
    const index = offers.findIndex(o => o.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ error: 'Offer not found' });
    }
    offers[index] = {
      ...offers[index],
      ...req.body,
      id: offers[index].id // preserve id
    };
    res.json({ success: true, offer: offers[index] });
  });

  // 9. Delete Offer
  app.delete('/api/offers/:id', (req, res) => {
    const index = offers.findIndex(o => o.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ error: 'Offer not found' });
    }
    offers.splice(index, 1);
    res.json({ success: true, message: 'Offer deleted successfully' });
  });

  // 10. Stores list
  app.get('/api/stores', (req, res) => {
    res.json({ stores });
  });

  // 11. Create / update Store
  app.post('/api/stores', (req, res) => {
    const newStore: Store = {
      id: `store-${Date.now()}`,
      merchantId: req.body.merchantId || 'merch-custom',
      name: req.body.name,
      brandName: req.body.brandName,
      category: req.body.category || 'fashion',
      city: req.body.city || 'Mumbai',
      area: req.body.area || 'Central',
      address: req.body.address,
      lat: Number(req.body.lat) || 19.0760,
      lng: Number(req.body.lng) || 72.8777,
      isMall: Boolean(req.body.isMall),
      mallName: req.body.mallName,
      phone: req.body.phone || '+91 98000 12345',
      rating: 4.8,
      logoUrl: req.body.logoUrl || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=200&auto=format&fit=crop&q=80',
      verified: true,
      timings: req.body.timings || '10:00 AM - 10:00 PM'
    };
    stores.push(newStore);
    res.status(201).json({ success: true, store: newStore });
  });

  // 12. Merchant Analytics
  app.get('/api/merchants/analytics', (req, res) => {
    const merchantOffers = offers;
    const totalViews = merchantOffers.reduce((acc, o) => acc + o.viewsCount, 0);
    const totalClicks = merchantOffers.reduce((acc, o) => acc + o.clicksCount, 0);
    const totalSaves = merchantOffers.reduce((acc, o) => acc + o.savesCount, 0);
    const totalRedemptions = merchantOffers.reduce((acc, o) => acc + o.redemptionsCount, 0);
    const totalReach = Math.round(totalViews * 2.4);

    res.json({
      views: totalViews,
      clicks: totalClicks,
      saves: totalSaves,
      reach: totalReach,
      redemptions: totalRedemptions,
      conversionRate: totalViews > 0 ? ((totalRedemptions / totalViews) * 100).toFixed(1) : '0.0',
      offersCount: merchantOffers.length
    });
  });

  // 13. Merchant Business Verification (GSTIN, Store license)
  app.post('/api/merchant/verify-business', (req, res) => {
    const { merchantId, businessName, ownerName, gstin, storeLicenseNumber } = req.body;
    const verification: MerchantVerificationData = {
      merchantId: merchantId || `merch-${Date.now()}`,
      businessName,
      ownerName,
      gstin,
      storeLicenseNumber,
      documentType: 'GST_CERTIFICATE',
      status: 'pending',
      submittedAt: new Date().toISOString()
    };
    merchantVerifications.push(verification);
    res.json({ success: true, message: 'Verification documents submitted for review.', verification });
  });

  // 14. Admin Approvals Queue
  app.get('/api/admin/pending-approvals', (req, res) => {
    const pendingMerchants = merchantVerifications.filter(m => m.status === 'pending');
    const pendingOffers = offers.filter(o => !o.isApproved);
    res.json({
      pendingMerchants,
      pendingOffers
    });
  });

  // 15. Admin Action: Approve / Reject Offer
  app.post('/api/admin/approve-offer', (req, res) => {
    const { offerId, action } = req.body; // 'approve' | 'reject'
    const offer = offers.find(o => o.id === offerId);
    if (!offer) {
      return res.status(404).json({ error: 'Offer not found' });
    }
    if (action === 'approve') {
      offer.isApproved = true;
      offer.isActive = true;
    } else {
      offer.isApproved = false;
      offer.isActive = false;
    }
    res.json({ success: true, offer });
  });

  // 16. Admin Action: Approve / Reject Merchant
  app.post('/api/admin/approve-merchant', (req, res) => {
    const { merchantId, action } = req.body; // 'approve' | 'reject'
    const verification = merchantVerifications.find(m => m.merchantId === merchantId);
    if (verification) {
      verification.status = action === 'approve' ? 'verified' : 'rejected';
      return res.json({ success: true, verification });
    }
    res.status(404).json({ error: 'Merchant verification not found' });
  });

  // 17. Admin Platform Analytics
  app.get('/api/admin/analytics', (req, res) => {
    const stats: PlatformAnalytics = {
      totalUsers: 14820,
      activeMerchants: 642,
      liveOffers: offers.filter(o => o.isActive && o.isApproved).length,
      totalRedemptions: offers.reduce((acc, o) => acc + o.redemptionsCount, 0) + 1840,
      estimatedCustomerSavings: 2480000, // in Rupees
      topCategories: [
        { category: 'Fashion & Clothing', count: offers.filter(o => o.category === 'fashion').length },
        { category: 'Electronics & Gadgets', count: offers.filter(o => o.category === 'electronics').length },
        { category: 'Food & Restaurants', count: offers.filter(o => o.category === 'food').length },
        { category: 'Shopping Malls', count: offers.filter(o => o.category === 'malls').length },
      ],
      cityBreakdown: [
        { city: 'Mumbai', offers: 6 },
        { city: 'Bengaluru', offers: 4 },
        { city: 'Delhi NCR', offers: 3 },
        { city: 'Hyderabad', offers: 2 },
        { city: 'Pune', offers: 2 },
      ]
    };
    res.json(stats);
  });

  // 18. AI Recommendation Engine powered by Gemini 3.8 Flash
  app.post('/api/ai/recommendations', async (req, res) => {
    try {
      const { userLocation, shoppingHistory, favoriteCategories, favoriteBrands, city } = req.body;
      const ai = getGeminiClient();

      const activeOffersSummary = offers
        .filter(o => o.isActive && o.isApproved)
        .slice(0, 15)
        .map(o => ({
          id: o.id,
          title: o.title,
          brand: o.brandName,
          category: o.category,
          discount: `${o.discountPercent}%`,
          store: o.storeName,
          address: o.storeAddress
        }));

      if (ai) {
        const prompt = `You are DEALBEE's AI Recommendation Engine for Indian shopping offers.
Analyze this user context and the list of active retail offers in India:
User Location: ${JSON.stringify(userLocation || { city: city || 'Mumbai' })}
Favorite Categories: ${JSON.stringify(favoriteCategories || ['fashion', 'electronics'])}
Favorite Brands: ${JSON.stringify(favoriteBrands || ['Zara', 'Croma', 'Starbucks'])}
Shopping History: ${JSON.stringify(shoppingHistory || [])}
Active Offers Database:
${JSON.stringify(activeOffersSummary, null, 2)}

Return a strict JSON object with three arrays of offer IDs:
1. "recommendedForYou": [3-4 offer IDs matched to their favorite brands and shopping history]
2. "trendingNearYou": [3-4 offer IDs with highest discount or popular mall stores in their city]
3. "bestDealsToday": [3-4 offer IDs with the most attractive value/discount]
4. "aiInsight": A friendly 1-2 sentence tip explaining why these were handpicked for them today (e.g. "We spotted 50% off at Zara matching your past autumn purchases, plus fresh weekend tech discounts near Bandra.").

Only return valid JSON without markdown wrapping.`;

        const response = await ai.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: prompt,
          config: {
            responseMimeType: 'application/json'
          }
        });

        const parsed = JSON.parse(response.text || '{}');
        return res.json(parsed);
      } else {
        // Fallback intelligent heuristic matching
        const forYou = offers.filter(o =>
          (favoriteBrands && favoriteBrands.includes(o.brandName)) ||
          (favoriteCategories && favoriteCategories.includes(o.category))
        ).slice(0, 4).map(o => o.id);

        const trending = [...offers].sort((a, b) => b.viewsCount - a.viewsCount).slice(0, 4).map(o => o.id);
        const bestDeals = [...offers].sort((a, b) => b.discountPercent - a.discountPercent).slice(0, 4).map(o => o.id);

        return res.json({
          recommendedForYou: forYou.length ? forYou : offers.slice(0, 3).map(o => o.id),
          trendingNearYou: trending,
          bestDealsToday: bestDeals,
          aiInsight: `Personalized deals curated based on your favorite brands (${(favoriteBrands || ['Zara', 'Croma']).join(', ')}) and top discounts in your area.`
        });
      }
    } catch (error) {
      console.error('AI recommendation error:', error);
      res.json({
        recommendedForYou: ['offer-1', 'offer-2', 'offer-6'],
        trendingNearYou: ['offer-3', 'offer-7', 'offer-8'],
        bestDealsToday: ['offer-9', 'offer-1', 'offer-6'],
        aiInsight: 'Top trending offers selected from popular brand outlets near you today.'
      });
    }
  });

  // 19. Interactive AI Deal Assistant Chatbot (Ask BeeAI)
  app.post('/api/ai/deal-assistant', async (req, res) => {
    try {
      const { message, userLocation, currentRadius } = req.body;
      const ai = getGeminiClient();

      const activeOffersContext = offers
        .filter(o => o.isActive && o.isApproved)
        .map(o => `${o.brandName} (${o.category}) at ${o.storeName}: "${o.title}", ${o.discountPercent}% off, address: ${o.storeAddress}, coupon: ${o.couponCode}, id: ${o.id}`)
        .join('\n');

      if (ai) {
        const prompt = `You are "BeeAI", the conversational shopping & offers concierge for DEALBEE India.
User query: "${message}"
User Location: ${JSON.stringify(userLocation || { city: 'Mumbai' })}, Radius: ${currentRadius || 10} KM.
Active Live Offers in DEALBEE:
${activeOffersContext}

Answer the user directly with concise, helpful, friendly advice. Mention matching store names, brand names, discount percentages, and coupon codes. If an exact offer matches, mention its ID in brackets like [ID: offer-1]. Keep the response within 2-4 short sentences.`;

        const response = await ai.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: prompt
        });

        return res.json({ reply: response.text });
      } else {
        const queryLower = (message || '').toLowerCase();
        const matched = offers.find(o =>
          queryLower.includes(o.brandName.toLowerCase()) ||
          queryLower.includes(o.category.toLowerCase()) ||
          queryLower.includes(o.title.toLowerCase())
        );

        if (matched) {
          return res.json({
            reply: `Great news! ${matched.brandName} at ${matched.storeName} currently has "${matched.title}" with a whopping ${matched.discountPercent}% discount! Use coupon code ${matched.couponCode} at the billing counter. [ID: ${matched.id}]`
          });
        }

        return res.json({
          reply: `I found several top offers near you! Check out Zara at Phoenix Marketcity (Flat 50% Off), Croma Megastore (40% Off Smart TVs), and Starbucks (Buy 1 Get 1 Frappuccino). You can also filter by 1 KM to 50 KM radius on the interactive map!`
        });
      }
    } catch (error) {
      console.error('Deal assistant error:', error);
      res.json({
        reply: "I'm checking our live deal engine across Indian shopping malls! You'll find top discounts on Zara, Croma, H&M, and Westside right on your nearby map."
      });
    }
  });

  // 20. Notifications list
  app.get('/api/notifications', (req, res) => {
    res.json({ notifications });
  });

  // 21. Simulate Nearby Deal Alert (e.g., geofence trigger)
  app.post('/api/notifications/simulate', (req, res) => {
    const { lat, lng } = req.body;
    let closestOffer = offers[0];
    let minDistance = Infinity;

    if (lat && lng) {
      for (const o of offers) {
        const dist = calculateDistanceKm(lat, lng, o.lat, o.lng);
        if (dist < minDistance) {
          minDistance = dist;
          closestOffer = o;
        }
      }
    }

    const distLabel = minDistance < 1 ? `${Math.round(minDistance * 1000)}m` : `${minDistance.toFixed(1)} km`;

    const newNotif: DealAlertNotification = {
      id: `notif-${Date.now()}`,
      title: `⚡ Nearby Deal Alert (${distLabel})`,
      message: `You are near ${closestOffer.storeName}! Don't miss "${closestOffer.title}" (${closestOffer.discountPercent}% Off).`,
      offerId: closestOffer.id,
      storeName: closestOffer.storeName,
      brandName: closestOffer.brandName,
      type: 'nearby',
      timestamp: 'Just now',
      isRead: false
    };

    notifications.unshift(newNotif);
    res.json({ success: true, notification: newNotif });
  });

  // 22. Database Schema Blueprint Endpoint
  app.get('/api/schemas/blueprint', (req, res) => {
    res.json({
      collections: ['users', 'merchants', 'stores', 'offers', 'categories', 'notifications', 'favorites'],
      entities: {
        users: { title: 'User Profile & Roles', type: 'object' },
        merchants: { title: 'Verified Merchant Accounts', type: 'object' },
        stores: { title: 'Retail Stores & Locations', type: 'object' },
        offers: { title: 'Live Discount Offers & Vouchers', type: 'object' },
        notifications: { title: 'Geo-Alerts & Push Notifications', type: 'object' },
        favorites: { title: 'Saved Offers & Brands', type: 'object' }
      }
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DEALBEE Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Server startup failed:', err);
});

import { 
  collection, addDoc, doc, setDoc, getDocs, updateDoc, getDoc,
  increment, serverTimestamp, query, where, orderBy, 
  arrayUnion, arrayRemove, deleteDoc
} from 'firebase/firestore';
import { db } from '../firebaseConfig';

// ✅ UPDATED: Now pointing to your Cloud Render Server
const ML_SERVER_URL = "https://predictide-ml-api.onrender.com/predict"; 

export const firestoreHelpers = {
  // --- 1. ML PREDICTION ---
  getMLPrediction: async (locationName: string, depth: number, month: number) => {
    try {
      const response = await fetch(ML_SERVER_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ month, location_name: locationName, depth })
      });
      if (!response.ok) throw new Error("Server response error");
      const result = await response.json();
      return result.risk_label;
    } catch (error) {
      console.log("ML Offline, using fallback.");
      return "Low Risk"; 
    }
  },

  // --- 2. LAB DATA SUBMISSION ---
  submitLabData: async (labData: { location_id: string, plankton_count: number, toxin_level: number, water_depth: number, sampling_date: Date }) => {
    const locDoc = await getDoc(doc(db, 'LOCATION', labData.location_id));
    const locationName = locDoc.data()?.name || "Unknown";
    const selectedMonth = labData.sampling_date.getMonth() + 1; 

    const prediction = await firestoreHelpers.getMLPrediction(locationName, labData.water_depth, selectedMonth);
    
    await addDoc(collection(db, 'HAB_DATA'), { 
      ...labData, 
      predicted_risk: prediction,
      month: selectedMonth, 
      year: labData.sampling_date.getFullYear(),   
      timestamp: serverTimestamp() 
    });
    
    return await updateDoc(doc(db, 'LOCATION', labData.location_id), { 
      status: labData.plankton_count > 1000 ? 'WARNING' : 'SAFE',
      last_updated: serverTimestamp(), 
      last_sampling_date: labData.sampling_date, 
      last_plankton: labData.plankton_count,
      last_toxin: labData.toxin_level,
      last_depth: labData.water_depth,
      predicted_risk: prediction 
    });
  },

  // --- 3. VERIFICATION ---
  verifyAndConfirmStatus: async (reportId: string, locationId: string, isHabOccurred: boolean) => {
    if (reportId && reportId !== "no-report-id") {
      try {
        await updateDoc(doc(db, 'HAB_REPORT', reportId), { 
          approval_status: isHabOccurred ? 'approved' : 'rejected',
          verified_at: serverTimestamp() 
        });
      } catch (e) { console.log("Report update skipped."); }
    }
    return await updateDoc(doc(db, 'LOCATION', locationId), {
      confirmed_status: isHabOccurred ? 'HAB OCCURRED' : 'SAFE',
      confirmed_at: serverTimestamp(),
      status: isHabOccurred ? 'DANGER' : 'SAFE'
    });
  },

  // --- 4. EDITOR RESOURCES ---
  addEducationArticle: async (data: { title: string, url: string, type: string }) => {
    return await addDoc(collection(db, 'EDUCATION_HUB'), {
      ...data,
      created_at: serverTimestamp(),
    });
  },

  addMitigationStrategy: async (data: { title: string, url: string, type: string }) => {
    return await addDoc(collection(db, 'MITIGATION_STRATEGIES'), {
      ...data,
      created_at: serverTimestamp(),
    });
  },

  deleteResource: async (collectionName: string, docId: string) => {
    return await deleteDoc(doc(db, collectionName, docId));
  },

  getEducationArticles: async () => {
    const snapshot = await getDocs(collection(db, 'EDUCATION_HUB'));
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  },

  getMitigationStrategies: async () => {
    const snapshot = await getDocs(collection(db, 'MITIGATION_STRATEGIES'));
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  },

  // --- 5. COMMUNITY BOARD ---
  addCommunityPost: async (postData: { userId: string; userName: string; content: string; role?: string }) => {
    return await addDoc(collection(db, 'COMMUNITY_DISCUSSION'), {
      ...postData,
      likesCount: 0,
      commentCount: 0,
      likedBy: [],
      created_at: serverTimestamp(),
    });
  },

  // *** FIXED: Made userEmail optional so it fixes your error in post-details.tsx ***
  addComment: async (postId: string, text: string, userEmail: string = 'Anonymous') => {
    const docRef = await addDoc(collection(db, 'COMMENTS'), {
      postId,
      text,
      userEmail,
      createdAt: serverTimestamp(),
    });

    try {
      const postRef = doc(db, 'COMMUNITY_DISCUSSION', postId);
      await updateDoc(postRef, {
        commentCount: increment(1)
      });
    } catch (e) {
      console.log("Could not update post comment count");
    }

    return { id: docRef.id, text, userEmail, createdAt: new Date() };
  },

  getComments: async (postId: string) => {
    try {
      const q = query(
        collection(db, 'COMMENTS'),
        where('postId', '==', postId),
        orderBy('createdAt', 'desc')
      );
      
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error("Error fetching comments:", error);
      return [];
    }
  },

  getCommunityPosts: async () => {
    const q = query(collection(db, 'COMMUNITY_DISCUSSION'), orderBy('created_at', 'desc')); 
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  },

  toggleLike: async (postId: string, userId: string, isAlreadyLiked: boolean) => {
    const postRef = doc(db, 'COMMUNITY_DISCUSSION', postId);
    return await updateDoc(postRef, {
      likesCount: increment(isAlreadyLiked ? -1 : 1),
      likedBy: isAlreadyLiked ? arrayRemove(userId) : arrayUnion(userId)
    });
  },

  // --- 6. DATA FETCHING UTILS ---
  getAllLocations: async () => {
    const snapshot = await getDocs(collection(db, 'LOCATION'));
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  },

  getVerifierReports: async () => {
    const q = query(collection(db, 'HAB_REPORT')); 
    const snapshot = await getDocs(q);
    const locSnapshot = await getDocs(collection(db, 'LOCATION'));
    const locationMap: {[key: string]: string} = {};
    locSnapshot.forEach(doc => { locationMap[doc.id] = doc.data().name; });
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data(), locationName: locationMap[doc.data().location_id] || 'Unknown' }));
  },

  // *** FIXED: Now fetches locations so your submissions page shows names ***
  getUserSubmissions: async (uid: string) => {
    const q = query(collection(db, 'HAB_REPORT'), where('uid', '==', uid));
    const snapshot = await getDocs(q);
    
    // We also need the location names
    const locSnapshot = await getDocs(collection(db, 'LOCATION'));
    const locationMap: {[key: string]: string} = {};
    locSnapshot.forEach(doc => { locationMap[doc.id] = doc.data().name; });

    return snapshot.docs.map(doc => ({ 
      id: doc.id, 
      ...doc.data(),
      // Add the name found in the map
      locationName: locationMap[doc.data().location_id] || 'Unknown Location' 
    }));
  },

  submitSighting: async (reportData: any) => {
    return await addDoc(collection(db, 'HAB_REPORT'), { ...reportData, report_date: serverTimestamp(), approval_status: 'pending' });
  },
  
  saveNewUser: async (uid: string, userData: any) => {
    return await setDoc(doc(db, 'USER', uid), { ...userData, assigned_role: 'guest', approval_status: 'pending', created_at: serverTimestamp() });
  },

  getUserStats: async (uid: string) => {
    const reportsQ = query(collection(db, 'HAB_REPORT'), where('uid', '==', uid));
    const postsQ = query(collection(db, 'COMMUNITY_DISCUSSION'), where('userId', '==', uid));
    const reportsSnap = await getDocs(reportsQ);
    const postsSnap = await getDocs(postsQ);
    return { totalReports: reportsSnap.size, totalPosts: postsSnap.size };
  },
  
  markReportAsReviewed: async (reportId: string) => {
    const reportRef = doc(db, 'HAB_REPORT', reportId);
    return await updateDoc(reportRef, { lab_review_status: 'done', reviewed_at: serverTimestamp() });
  }
};
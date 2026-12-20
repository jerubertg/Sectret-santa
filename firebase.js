import {initializeApp} from 'firebase/app';import {getAuth} from 'firebase/auth';import {getFunctions,httpsCallable} from 'firebase/functions';
const app=initializeApp({apiKey:import.meta.env.VITE_FB_API_KEY,authDomain:import.meta.env.VITE_FB_AUTH_DOMAIN,projectId:import.meta.env.VITE_FB_PROJECT_ID,appId:import.meta.env.VITE_FB_APP_ID});
export const auth=getAuth(app);const fns=getFunctions(app,'us-central1');
export const call=(n,d={})=>httpsCallable(fns,n)(d).then(r=>r.data);

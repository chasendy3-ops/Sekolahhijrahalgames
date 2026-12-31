
const firebaseConfigAuth = {
  apiKey: "AIzaSyDB_ayhOCMG-puycVH_9UCAb0OdpcIvFiw",
  authDomain: "sendymanga-4419f.firebaseapp.com",
  databaseURL: "https://sendymanga-4419f-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "sendymanga-4419f",
  storageBucket: "sendymanga-4419f.firebasestorage.app",
  messagingSenderId: "27391753411",
  appId: "1:27391753411:web:69306d439d2348c9593676"
};
const firebaseConfigMabar = {
  apiKey: "AIzaSyBL8MKPahsWBpVwIbXcHY5bLWlfKMlQzDg",
  authDomain: "tebakkata-6faba.firebaseapp.com",
  databaseURL: "https://tebakkata-6faba-default-rtdb.firebaseio.com",
  projectId: "tebakkata-6faba",
  storageBucket: "tebakkata-6faba.firebasestorage.app",
  messagingSenderId: "497076890001",
  appId: "1:497076890001:web:0f335faf6d54b828151230"
};

let authApp=null, authDB=null, authInstance=null;
let mabarApp=null, mabarDB=null;
let firebaseAuthReady=false, firebaseMabarReady=false;

function initFirebaseAuth() {
  if (firebaseAuthReady || authInstance) return;
  try {
    authApp = firebase.initializeApp(firebaseConfigAuth, 'authApp');
    authDB = authApp.database();
    authInstance = authApp.auth();
    try { authInstance.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(()=>{}); } catch(e) {}
    firebaseAuthReady = true;
  } catch(e) {}
}
function initFirebaseMabar() {
  if (firebaseMabarReady || mabarDB) return;
  try {
    mabarApp = firebase.initializeApp(firebaseConfigMabar, 'mabarApp');
    mabarDB = mabarApp.database();
    firebaseMabarReady = true;
  } catch(e) {}
}

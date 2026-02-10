import { initializeApp } from "https://www.gstatic.com/firebasejs/9.15.0/firebase-app.js";
import { getFirestore, collection, addDoc, onSnapshot, query, where, serverTimestamp } from "https://www.gstatic.com/firebasejs/9.15.0/firebase-firestore.js";

const firebaseConfig = { /* PASTE YOUR FIREBASE CONFIG HERE */ };
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// --- 1. TOKEN GENERATION LOGIC ---
async function generateAutoToken() {
    // In a real app, count documents in DB to increment
    return "TKN-" + Math.floor(Math.random() * 1000); 
}

// --- 2. RECEPTIONIST: ADD PATIENT ---
const btnGenerate = document.getElementById('btn-generate');
btnGenerate.addEventListener('click', async () => {
    const name = document.getElementById('p-name').value;
    const age = document.getElementById('p-age').value;
    const token = await generateAutoToken();

    await addDoc(collection(db, "appointments"), {
        patientName: name,
        age: age,
        token: token,
        status: "waiting", // Doctor sees this
        timestamp: serverTimestamp()
    });
    alert("Patient Added. Token: " + token);
});

// --- 3. DOCTOR: REAL-TIME QUEUE ---
const queueContainer = document.getElementById('patient-queue');
const q = query(collection(db, "appointments"), where("status", "==", "waiting"));

onSnapshot(q, (snapshot) => {
    queueContainer.innerHTML = "";
    snapshot.forEach((doc) => {
        const data = doc.data();
        const div = document.createElement('div');
        div.className = "card";
        div.innerHTML = `
            <h4>${data.token}: ${data.patientName}</h4>
            <textarea id="presc-${doc.id}" placeholder="Write Prescription..."></textarea>
            <button onclick="submitPrescription('${doc.id}')">Finish Consultation</button>
        `;
        queueContainer.appendChild(div);
    });
});

// Exposed to window for the button click
window.submitPrescription = async (id) => {
    const presc = document.getElementById(`presc-${id}`).value;
    // Update Firebase doc status to "billed" and add prescription
    // Receptionist will then see it in their billing area
};
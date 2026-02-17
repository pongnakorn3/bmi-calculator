import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";
import { getFirestore, collection, addDoc, query, where, getDocs, serverTimestamp, orderBy, doc, deleteDoc } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyB-Hr3gcOl7pVj8z2tIOee4zWxDpW4qwbA",
    authDomain: "calculet-bmi.firebaseapp.com",
    projectId: "calculet-bmi",
    storageBucket: "calculet-bmi.firebasestorage.app",
    messagingSenderId: "355800086331",
    appId: "1:355800086331:web:5fc25f3156138f0ebd691e"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const authSection = document.getElementById('authSection');
const appSection = document.getElementById('appSection');
let currentUserUID = null;

// --- ระบบ User Authentication ---
document.getElementById('btnRegister').addEventListener('click', () => {
    const e = document.getElementById('email').value;
    const p = document.getElementById('password').value;
    if(p.length < 6) return alert("รหัสผ่านต้อง 6 ตัวขึ้นไปครับ");
    createUserWithEmailAndPassword(auth, e, p)
        .then(() => alert("สมัครสมาชิกสำเร็จ!"))
        .catch(error => alert("สมัครไม่ผ่าน: " + error.message));
});

document.getElementById('btnLogin').addEventListener('click', () => {
    const e = document.getElementById('email').value;
    const p = document.getElementById('password').value;
    signInWithEmailAndPassword(auth, e, p)
        .catch(error => alert("อีเมลหรือรหัสผ่านไม่ถูกต้อง!"));
});

document.getElementById('btnLogout').addEventListener('click', () => signOut(auth));

onAuthStateChanged(auth, (user) => {
    if (user) {
        currentUserUID = user.uid;
        authSection.classList.add('hidden');
        appSection.classList.remove('hidden');
        loadHistory(); 
    } else {
        currentUserUID = null;
        authSection.classList.remove('hidden');
        appSection.classList.add('hidden');
        document.getElementById('result').style.display = "none";
    }
});

// --- ระบบคำนวณ BMI และบันทึกลง Database ---
document.getElementById('calcBtn').addEventListener('click', async function() {
    const weight = parseFloat(document.getElementById('weight').value);
    const heightCm = parseFloat(document.getElementById('height').value);
    const resultDiv = document.getElementById('result');

    if (!weight || !heightCm) {
        alert("กรุณากรอกข้อมูลให้ครบถ้วน");
        return;
    }

    const heightM = heightCm / 100;
    const bmi = (weight / (heightM * heightM)).toFixed(2);
    
    let statusTitle = "";
    let textColor = "";
    let adviceHtml = "";

    // เงื่อนไขการประเมิน BMI
    if (bmi < 18.5) {
        statusTitle = "น้ำหนักน้อยกว่ามาตรฐาน"; textColor = "#6c757d"; 
        adviceHtml = "<p>ควรรับประทานอาหารที่มีประโยชน์เพิ่มขึ้น เพื่อให้ร่างกายอยู่ในเกณฑ์มาตรฐาน</p>";
    } else if (bmi >= 18.5 && bmi <= 22.9) {
        statusTitle = "น้ำหนักปกติ (สุขภาพดี)"; textColor = "#28a745"; 
        adviceHtml = "<p>รักษาสุขภาพได้ดีมาก แนะนำให้ออกกำลังกายและทานอาหารที่มีประโยชน์ต่อไป</p>";
    } else if (bmi >= 23.0 && bmi <= 24.9) {
        statusTitle = "ภาวะน้ำหนักเกิน (Overweight)"; textColor = "#fd7e14"; 
        adviceHtml = "<p>ควรเริ่มควบคุมอาหารและออกกำลังกายเพื่อไม่ให้น้ำหนักเพิ่มขึ้นไปสู่เกณฑ์โรคอ้วน</p>";
    } else if (bmi >= 25.0 && bmi <= 29.9) {
        statusTitle = "โรคอ้วนระดับที่ 1 (Class I: อ้วนระดับทั่วไป)"; textColor = "#dc3545"; 
        adviceHtml = `<p><strong>📌 คำแนะนำ:</strong></p><ul><li>ควบคุมอาหาร ลดหวาน มัน เค็ม และของทอด</li><li>ลดน้ำอัดลม ชานม ขนมหวาน</li><li>เพิ่มผัก ผลไม้ และโปรตีนไขมันต่ำ</li><li>ชั่งน้ำหนักและติดตาม BMI สม่ำเสมอ</li></ul><p><strong>🎯 เป้าหมาย:</strong> ลดน้ำหนัก 5–10% ภายใน 6 เดือน</p><p><strong>🏃‍♂️ การดูแล/ออกกำลังกาย:</strong> เดินเร็ว, ปั่นจักรยาน, แอโรบิกเบา ๆ</p><p><em>⏱ อย่างน้อย 30 นาที/วัน สัปดาห์ละ 5 วัน</em></p>`;
    } else if (bmi >= 30.0 && bmi <= 34.9) {
        statusTitle = "โรคอ้วนระดับที่ 2 (Class II: อ้วนระดับอันตราย)"; textColor = "#c82333"; 
        adviceHtml = `<p><strong>📌 คำแนะนำ:</strong></p><ul><li>ควบคุมอาหารอย่างจริงจัง อาจปรึกษานักโภชนาการ</li><li>จำกัดพลังงานต่อวันตามคำแนะนำแพทย์</li><li>ตรวจคัดกรองโรคร่วม เช่น เบาหวาน ความดัน ไขมันสูง</li><li>พบแพทย์เพื่อติดตามผลอย่างต่อเนื่อง</li></ul><p><strong>🎯 เป้าหมาย:</strong> ลดน้ำหนักอย่างน้อย 10% และควบคุมโรคร่วม</p><p><strong>🏃‍♂️ การดูแล/ออกกำลังกาย:</strong> เดินช้า–ปานกลาง, ว่ายน้ำ, ปั่นจักรยานอยู่กับที่, ออกกำลังกายในน้ำ</p><p><em>⏱ ครั้งละ 20–30 นาที เน้นแรงกระแทกต่ำ (พร้อมแอโรบิก + เวทเทรนนิ่ง)</em></p>`;
    } else {
        statusTitle = "โรคอ้วนระดับที่ 3 (Class III: อ้วนระดับรุนแรง/ทุพพลภาพ)"; textColor = "#721c24"; 
        adviceHtml = `<p><strong>📌 คำแนะนำ:</strong></p><ul><li>ควบคุมอาหารภายใต้การดูแลแพทย์/นักโภชนาการ</li><li>ประเมินโรคร่วมอย่างละเอียด</li><li>อาจพิจารณาการใช้ยาลดน้ำหนัก หรือผ่าตัดลดน้ำหนักตามข้อบ่งชี้แพทย์</li><li>ติดตามผลอย่างใกล้ชิด</li></ul><p><strong>🎯 เป้าหมาย:</strong> ลดความเสี่ยงโรคแทรกซ้อน และปรับพฤติกรรมระยะยาว</p><p><strong>🏃‍♂️ การดูแล/ออกกำลังกาย:</strong> เดินช้าในระยะสั้น, ยืดเหยียดกล้ามเนื้อ, กายบริหารเบา ๆ บนเก้าอี้, แอโรบิกในน้ำ</p><p><em>⏱ ควรอยู่ภายใต้คำแนะนำแพทย์/พยาบาล เริ่มแบบเบา ๆ แล้วค่อยเพิ่ม</em></p>`;
    }

    resultDiv.style.display = "block";
    resultDiv.innerHTML = `
        <h3 style="color:${textColor}">BMI: ${bmi}</h3>
        <p class="highlight" style="color:${textColor}">ผลประเมิน: ${statusTitle}</p>
        ${adviceHtml}
    `;

    // บันทึกลง Firestore
    try {
        await addDoc(collection(db, "bmi_history"), {
            uid: currentUserUID,
            weight: weight,
            height: heightCm,
            bmi: bmi,
            status: statusTitle,
            timestamp: serverTimestamp()
        });
        loadHistory(); 
    } catch (e) {
        console.error("บันทึกข้อมูลไม่สำเร็จ: ", e);
    }
});

// --- ระบบดึงประวัติมาโชว์ ---
async function loadHistory() {
    const historyList = document.getElementById('historyList');
    historyList.innerHTML = "กำลังโหลด...";

    try {
        const q = query(collection(db, "bmi_history"), where("uid", "==", currentUserUID), orderBy("timestamp", "desc"));
        const querySnapshot = await getDocs(q);
        
        historyList.innerHTML = "";
        if(querySnapshot.empty) {
            historyList.innerHTML = "<span style='color:gray;'>ยังไม่มีประวัติการคำนวณครับ ลองคำนวณดูเลย!</span>";
            return;
        }

        querySnapshot.forEach((doc) => {
            const data = doc.data();
            let dateStr = "เมื่อสักครู่";
            if(data.timestamp) {
                const date = data.timestamp.toDate();
                dateStr = `${date.getDate()}/${date.getMonth()+1}/${date.getFullYear()} ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`;
            }

            // 🎯 แสดงข้อมูลและปุ่มลบ (แก้ไขให้ปุ่มไม่ยืดตาม CSS หลักแล้ว)
            historyList.innerHTML += `
            <div class="history-item" style="position: relative; padding-right: 70px; margin-bottom: 10px; padding-bottom: 10px; border-bottom: 1px solid #eee;">
                <small style="color: gray;">📅 ${dateStr}</small><br>
                น้ำหนัก: <b>${data.weight}</b> kg | ส่วนสูง: <b>${data.height}</b> cm <br>
                <span style="color: #007bff; font-weight: bold;">BMI: ${data.bmi}</span> 
                <span style="font-size: 12px; background: #eee; padding: 2px 5px; border-radius: 4px; margin-left: 5px;">${data.status}</span>
                
                <button onclick="deleteRecord('${doc.id}')" style="position: absolute; right: 5px; top: 50%; transform: translateY(-50%); width: max-content; margin: 0; background-color: #ff4d4d; color: white; border: none; padding: 4px 10px; border-radius: 15px; font-size: 12px; cursor: pointer; box-shadow: 0px 2px 4px rgba(0,0,0,0.1);">
                    ลบ 🗑️
                </button>
            </div>`;
        });
    } catch (e) {
        console.error("ดึงข้อมูลไม่สำเร็จ: ", e);
        historyList.innerHTML = "ดึงประวัติไม่ได้ (อาจเป็นเพราะเพิ่งสร้าง Database ใหม่ ให้ลองรีเฟรชหรือกดคำนวณใหม่อีกครั้งครับ)";
    }
}

// --- ฟังก์ชันสำหรับลบข้อมูล ---
window.deleteRecord = async function(docId) {
    const confirmDelete = confirm("คุณแน่ใจหรือไม่ว่าต้องการลบประวัตินี้?");
    if (confirmDelete) {
        try {
            await deleteDoc(doc(db, "bmi_history", docId));
            loadHistory();
        } catch (error) {
            console.error("ลบข้อมูลไม่สำเร็จ: ", error);
            alert("ไม่สามารถลบข้อมูลได้ครับ");
        }
    }
};
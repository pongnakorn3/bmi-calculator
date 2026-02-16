document.getElementById('calcBtn').addEventListener('click', function() {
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

    if (bmi < 18.5) {
        statusTitle = "น้ำหนักน้อยกว่ามาตรฐาน";
        textColor = "#6c757d"; // สีเทา
        adviceHtml = "<p>ควรรับประทานอาหารที่มีประโยชน์เพิ่มขึ้น เพื่อให้ร่างกายอยู่ในเกณฑ์มาตรฐาน</p>";
    } else if (bmi >= 18.5 && bmi <= 22.9) {
        statusTitle = "น้ำหนักปกติ (สุขภาพดี)";
        textColor = "#28a745"; // สีเขียว
        adviceHtml = "<p>รักษาสุขภาพได้ดีมาก แนะนำให้ออกกำลังกายและทานอาหารที่มีประโยชน์ต่อไป</p>";
    } else if (bmi >= 23.0 && bmi <= 24.9) {
        statusTitle = "ภาวะน้ำหนักเกิน (Overweight)";
        textColor = "#fd7e14"; // สีส้ม
        adviceHtml = "<p>ควรเริ่มควบคุมอาหารและออกกำลังกายเพื่อไม่ให้น้ำหนักเพิ่มขึ้นไปสู่เกณฑ์โรคอ้วน</p>";
    } else if (bmi >= 25.0 && bmi <= 29.9) {
        statusTitle = "โรคอ้วนระดับที่ 1 (Class I: อ้วนระดับทั่วไป)";
        textColor = "#dc3545"; // สีแดง
        adviceHtml = `
            <p><strong>📌 คำแนะนำ:</strong></p>
            <ul>
                <li>ควบคุมอาหาร ลดหวาน มัน เค็ม และของทอด</li>
                <li>ลดน้ำอัดลม ชานม ขนมหวาน</li>
                <li>เพิ่มผัก ผลไม้ และโปรตีนไขมันต่ำ</li>
                <li>ชั่งน้ำหนักและติดตาม BMI สม่ำเสมอ</li>
            </ul>
            <p><strong>🎯 เป้าหมาย:</strong> ลดน้ำหนัก 5–10% ภายใน 6 เดือน</p>
            <p><strong>🏃‍♂️ การดูแล/ออกกำลังกาย:</strong> เดินเร็ว, ปั่นจักรยาน, แอโรบิกเบา ๆ</p>
            <p><em>⏱ อย่างน้อย 30 นาที/วัน สัปดาห์ละ 5 วัน</em></p>
        `;
    } else if (bmi >= 30.0 && bmi <= 34.9) {
        statusTitle = "โรคอ้วนระดับที่ 2 (Class II: อ้วนระดับอันตราย)";
        textColor = "#c82333"; // สีแดงเข้ม
        adviceHtml = `
            <p><strong>📌 คำแนะนำ:</strong></p>
            <ul>
                <li>ควบคุมอาหารอย่างจริงจัง อาจปรึกษานักโภชนาการ</li>
                <li>จำกัดพลังงานต่อวันตามคำแนะนำแพทย์</li>
                <li>ตรวจคัดกรองโรคร่วม เช่น เบาหวาน ความดัน ไขมันสูง</li>
                <li>พบแพทย์เพื่อติดตามผลอย่างต่อเนื่อง</li>
            </ul>
            <p><strong>🎯 เป้าหมาย:</strong> ลดน้ำหนักอย่างน้อย 10% และควบคุมโรคร่วม</p>
            <p><strong>🏃‍♂️ การดูแล/ออกกำลังกาย:</strong> เดินช้า–ปานกลาง, ว่ายน้ำ, ปั่นจักรยานอยู่กับที่, ออกกำลังกายในน้ำ</p>
            <p><em>⏱ ครั้งละ 20–30 นาที เน้นแรงกระแทกต่ำ (พร้อมแอโรบิก + เวทเทรนนิ่ง)</em></p>
        `;
    } else {
        statusTitle = "โรคอ้วนระดับที่ 3 (Class III: อ้วนระดับรุนแรง/ทุพพลภาพ)";
        textColor = "#721c24"; // สีแดงเข้มมาก
        adviceHtml = `
            <p><strong>📌 คำแนะนำ:</strong></p>
            <ul>
                <li>ควบคุมอาหารภายใต้การดูแลแพทย์/นักโภชนาการ</li>
                <li>ประเมินโรคร่วมอย่างละเอียด</li>
                <li>อาจพิจารณาการใช้ยาลดน้ำหนัก หรือผ่าตัดลดน้ำหนักตามข้อบ่งชี้แพทย์</li>
                <li>ติดตามผลอย่างใกล้ชิด</li>
            </ul>
            <p><strong>🎯 เป้าหมาย:</strong> ลดความเสี่ยงโรคแทรกซ้อน และปรับพฤติกรรมระยะยาว</p>
            <p><strong>🏃‍♂️ การดูแล/ออกกำลังกาย:</strong> เดินช้าในระยะสั้น, ยืดเหยียดกล้ามเนื้อ, กายบริหารเบา ๆ บนเก้าอี้, แอโรบิกในน้ำ</p>
            <p><em>⏱ ควรอยู่ภายใต้คำแนะนำแพทย์/พยาบาล เริ่มแบบเบา ๆ แล้วค่อยเพิ่ม</em></p>
        `;
    }

    // แสดงผลบนหน้าเว็บ
    resultDiv.style.display = "block";
    resultDiv.innerHTML = `
        <h3 style="color:${textColor}">BMI: ${bmi}</h3>
        <p class="highlight" style="color:${textColor}">ผลประเมิน: ${statusTitle}</p>
        ${adviceHtml}
    `;
});
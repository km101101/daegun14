const timetable = {
    "월": ["자율활동", "생활과인성", "음악", "진로활동", "체육1", "공통수학1", "공통영어1"],
    "화": ["한국사1", "공통영어1", "공통국어1", "통합사회1", "통합과학1", "공통수학1", "과학탐구실험1"],
    "수": ["공통수학1", "통합사회1", "공통국어1", "체육1", "생활과인성", "통합과학1", "공강"],
    "목": ["한국사1", "공통국어1", "공통영어1", "공통수학1", "공강", "통합사회1", "통합과학1"],
    "금": ["음악", "공통국어1", "통합과학1", "공통영어1", "한국사1", "통합사회1", "동아리"]
};


const teachers = {
    "월": ["정성민", "장개석", "박시욱", "최영일", "박진우", "권정훈", "이철주"],
    "화": ["이인옥", "이철주", "김정화", "정성민", "최병곤", "권정훈", "윤석준"],
    "수": ["권정훈", "김태윤", "김정화", "박진우", "장개석", "정민준", "-"],
    "목": ["이인옥", "김정화", "이철주", "권정훈", "윤석준", "김태윤", "김수연"],
    "금": ["박시욱", "김정화", "김서윤", "이철주", "이인옥", "김대일", "-"]
};


const periods = [
    { n: "아침", s: "07:50", e: "08:10", label: "아침자습" },
    { n: "방송", s: "08:10", e: "08:20", label: "전달방송" },
    { n: "청소", s: "08:20", e: "08:30", label: "청소시간" },
    { n: "1", s: "08:30", e: "09:20" },
    { n: "2", s: "09:30", e: "10:20" },
    { n: "3", s: "10:30", e: "11:20" },
    { n: "4", s: "11:30", e: "12:20" },
    { n: "점심", s: "12:20", e: "13:10", label: "점심식사" },
    { n: "5", s: "13:10", e: "14:20" },
    { n: "6", s: "14:30", e: "15:20" },
    { n: "7", s: "15:30", e: "16:20" },
    { n: "종례", s: "16:20", e: "16:40", label: "종례시간" },
    { n: "방과", s: "16:40", e: "18:20", label: "오자" },
    { n: "석식", s: "18:20", e: "19:10", label: "저녁식사" },
    { n: "야자1", s: "19:30", e: "21:00", label: "야간자습1" },
    { n: "야자2", s: "21:10", e: "22:00", label: "야간자습2" }
];


// 주말 전용 일정 (토, 일 동일)
const weekendPeriods = [
    { n: "수학", s: "15:00", e: "18:00", label: "수학" }
];


window.addEventListener('keydown', function(e) {
    const overlay = document.getElementById('emergency-overlay');
    const img = document.getElementById('emergency-img');
    const pdf = document.getElementById('emergency-pdf');


    if (e.key === "ArrowLeft") {
        overlay.style.display = 'block';
        img.style.display = 'block';
        pdf.style.display = 'none';
    } 
    else if (e.key === "ArrowRight") {
        overlay.style.display = 'block';
        pdf.style.display = 'block';
        img.style.display = 'none';
    }
    else if (e.key === "Escape") {
        overlay.style.display = 'none';
    }
});


function update() {
    const now = new Date();
    const dayNames = ['일','월','화','수','목','금','토'];
    const currentDay = dayNames[now.getDay()];
    
    // 주말 여부 체크하여 리스트 선택
    const activePeriods = (currentDay === "토" || currentDay === "일") ? weekendPeriods : periods;
    
    const curSecTotal = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
    
    const dateEl = document.getElementById('today-date');
    if(dateEl) dateEl.innerText = `${now.getMonth()+1}월 ${now.getDate()}일 ${currentDay}요일`;


    let found = false;
    for (let i = 0; i < activePeriods.length; i++) {
        const p = activePeriods[i];
        const [sH, sM] = p.s.split(':').map(Number);
        const [eH, eM] = p.e.split(':').map(Number);
        const startSec = sH * 3600 + sM * 60;
        const endSec = eH * 3600 + eM * 60;


        if (curSecTotal >= startSec && curSecTotal < endSec) {
            displayPeriod('cp', p, currentDay);
            if (i + 1 < activePeriods.length) displayPeriod('np', activePeriods[i + 1], currentDay);
            else clearPeriod('np');


            const diff = endSec - curSecTotal;
            const h = Math.floor(diff / 3600).toString().padStart(2, '0');
            const m = Math.floor((diff % 3600) / 60).toString().padStart(2, '0');
            const s = (diff % 60).toString().padStart(2, '0');
            const timerEl = document.getElementById('timer');
            if(timerEl) timerEl.innerText = `${h}:${m}:${s}`;
            
            found = true; 
            break;
        }
    }


    if (!found) {
        clearPeriod('cp');
        clearPeriod('np');
        const timerEl = document.getElementById('timer');
        if(timerEl) timerEl.innerText = "00:00:00";
    }
}


function displayPeriod(id, p, day) {
    const nEl = document.getElementById(id + '-n');
    const sEl = document.getElementById(id + '-s');
    const tEl = document.getElementById(id + '-t');
    if(!nEl || !sEl || !tEl) return;


    nEl.innerText = p.n;
    if (!isNaN(p.n) && timetable[day]) {
        const idx = parseInt(p.n) - 1;
        sEl.innerText = timetable[day][idx] || "-";
        tEl.innerText = (teachers[day] && teachers[day][idx]) || "-";
    } else {
        sEl.innerText = p.label || p.n;
        tEl.innerText = "-"; // 주말 수학이나 특수 교시는 선생님 이름 공란 처리
    }
}


function clearPeriod(id) {
    const nEl = document.getElementById(id + '-n');
    const sEl = document.getElementById(id + '-s');
    const tEl = document.getElementById(id + '-t');
    if(nEl) nEl.innerText = "-";
    if(sEl) sEl.innerText = "일정 없음";
    if(tEl) tEl.innerText = "-";
}


function openModal() { document.getElementById('dday-modal').style.display = 'flex'; }
function closeModal() { document.getElementById('dday-modal').style.display = 'none'; }
function saveDday() {
    const d = document.getElementById('input-date').value;
    const t = document.getElementById('input-text').value;
    if (!d || !t) return;
    const diff = Math.ceil((new Date(d).setHours(0,0,0,0) - new Date().setHours(0,0,0,0)) / (1000 * 60 * 60 * 24));
    let ddayStr = diff === 0 ? "D-Day" : (diff > 0 ? `D-${diff}` : `D+${Math.abs(diff)}`);
    document.getElementById('dday-text').innerText = `${t} ${ddayStr}`;
    closeModal();
}


setInterval(update, 1000); 
update();
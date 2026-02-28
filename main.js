// =========================================
// PAGE INITIALIZATION
// =========================================
document.addEventListener('DOMContentLoaded', () => {
    const bodyClass = document.body.className;

    if (bodyClass.includes('page-landing')) {
        initLandingPage();
    } else if (bodyClass.includes('page-dashboard')) {
        initDashboardPage();
    }
});

// =========================================
// LANDING PAGE LOGIC
// =========================================
function initLandingPage() {
    window.addEventListener('scroll', () => {
        const nav = document.querySelector('.navbar');
        if (window.scrollY > 50) {
            nav.style.background = 'rgba(255, 255, 255, 1)';
            nav.style.boxShadow = '0 4px 20px rgba(0,0,0,0.1)';
        } else {
            nav.style.background = 'rgba(255, 255, 255, 0.95)';
            nav.style.boxShadow = '0 2px 10px rgba(0,0,0,0.1)';
        }
    });
}

function selectPlan(plan) {
    alert(`You selected the ${plan} plan! Redirecting to signup...`);
    window.location.href = 'login.html';
}

// =========================================
// LOGIN PAGE LOGIC
// =========================================
let isLogin = true;

function toggleForm(e) {
    e.preventDefault();
    isLogin = !isLogin;
    const nameGroup = document.getElementById('name-group');
    const title = document.getElementById('form-title');
    const toggleMsg = document.getElementById('toggle-msg');
    const toggleLink = document.getElementById('toggle-link');
    const authBox = document.getElementById('auth-box');

    authBox.style.transform = 'rotateY(90deg)';
    
    setTimeout(() => {
        if (isLogin) {
            title.innerText = "Agent Login";
            nameGroup.style.display = "none";
            toggleMsg.innerText = "Don't have an account?";
            toggleLink.innerText = "Sign Up";
        } else {
            title.innerText = "Create Agency Account";
            nameGroup.style.display = "block";
            toggleMsg.innerText = "Already have an account?";
            toggleLink.innerText = "Log In";
        }
        authBox.style.transform = 'rotateY(0deg)';
    }, 300);
}

function handleAuth(e) {
    e.preventDefault();
    window.location.href = 'dashboard.html';
}

// =========================================
// DASHBOARD PAGE LOGIC
// =========================================
const dashboardData = {
    hotels: [
        { name: "Grand Plaza Resort", location: "New York, USA", img: "https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=2070", price: "$120 B2B" },
        { name: "Oceanview Villas", location: "Bali, Indonesia", img: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?q=80&w=2070", price: "$85 B2B" },
        { name: "Alpine Retreat", location: "Swiss Alps", img: "https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?q=80&w=2070", price: "$200 B2B" }
    ],
    taxis: [
        { name: "City Cab Co.", location: "London, UK", img: "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?q=80&w=2070", price: "$40/day B2B" },
        { name: "Luxury Transfers", location: "Dubai, UAE", img: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?q=80&w=2070", price: "$150/day B2B" }
    ],
    vendors: [
        { name: "Desert Safari Guides", location: "Dubai, UAE", img: "https://images.unsplash.com/photo-1451337516015-6b6e9a44a8a3?q=80&w=1974", price: "$30/pax B2B" },
        { name: "Scuba Master", location: "Maldives", img: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?q=80&w=2070", price: "$50/pax B2B" }
    ]
};

function initDashboardPage() {
    // Load hotels by default by finding the first active nav item and manually calling switchTab
    const firstTab = document.querySelector('.nav-menu li.active');
    switchTab({ target: firstTab }, 'hotels');
}

function switchTab(event, tabName) {
    // Update active class
    document.querySelectorAll('.nav-menu li').forEach(li => li.classList.remove('active'));
    if(event && event.target) {
        event.target.classList.add('active');
    }

    const grid = document.getElementById('content-grid');
    grid.innerHTML = ''; 

    if(tabName === 'packages') {
        grid.innerHTML = `<h2>Package Builder Feature Coming Soon!</h2>`;
        return;
    }

    // Populate data
    dashboardData[tabName].forEach(item => {
        const card = document.createElement('div');
        card.className = 'vendor-card';
        card.innerHTML = `
            <img src="${item.img}" alt="${item.name}" class="vendor-img">
            <div class="vendor-info">
                <h3>${item.name}</h3>
                <p>${item.location} | <strong>${item.price}</strong></p>
                <button class="btn-contact">Get Contact Info</button>
            </div>
        `;
        grid.appendChild(card);
    });
}
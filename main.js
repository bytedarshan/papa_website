// =========================================
// PRELOADER & SCROLL LOGIC
// =========================================
window.addEventListener('load', () => {
    const preloader = document.getElementById('preloader');
    if (preloader) {
        setTimeout(() => {
            preloader.classList.add('preloader-hidden');
        }, 1200); 
    }
});

function initScrollAnimations() {
    const reveals = document.querySelectorAll('.reveal-up');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, { threshold: 0.1 });

    reveals.forEach(reveal => observer.observe(reveal));
}

// =========================================
// PAGE INITIALIZATION
// =========================================
document.addEventListener('DOMContentLoaded', () => {
    const bodyClass = document.body.className;

    initScrollAnimations();

    if (bodyClass.includes('page-landing')) {
        initLandingPage();
    } else if (bodyClass.includes('page-dashboard')) {
        initDashboardPage();
    } else if (bodyClass.includes('page-flights')) {
        initFlightsPage();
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
    window.location.href = 'login.html';
}

function redirectToSearch() {
    const from = document.getElementById('flight-from').value || 'BLR';
    const to = document.getElementById('flight-to').value || 'DEL';
    const date = document.getElementById('flight-date').value;

    if (!date) {
        alert("Please select a departure date.");
        return;
    }
    window.location.href = `flights.html?from=${from}&to=${to}&date=${date}`;
}

// =========================================
// FLIGHTS PAGE LOGIC & FILTERING
// =========================================
let allFlights = []; 

function initFlightsPage() {
    const urlParams = new URLSearchParams(window.location.search);
    const from = urlParams.get('from');
    const to = urlParams.get('to');
    const date = urlParams.get('date');

    if (from) document.getElementById('mod-from').value = from;
    if (to) document.getElementById('mod-to').value = to;
    if (date) document.getElementById('mod-date').value = date;

    fetchFlights();
}

async function fetchFlights() {
    const from = document.getElementById('mod-from').value || 'BLR';
    const to = document.getElementById('mod-to').value || 'DEL';
    const date = document.getElementById('mod-date').value;
    const resultsList = document.getElementById('flight-results-list');

    resultsList.innerHTML = '<p style="padding: 20px;">Fetching live flight data...</p>';
    document.getElementById('route-title').innerText = `Flights from ${from} to ${to}`;

    try {
        const response = await fetch('http://localhost:3000/api/search-flights', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ from, to, date })
        });

        const result = await response.json();

        if (result.success) {
            allFlights = result.data; 
            applyFilters(); 
        }
    } catch (error) {
        console.error("API Error:", error);
        resultsList.innerHTML = '<p style="color: #e74c3c;">Failed to connect to the server.</p>';
    }
}

function updatePriceLabel() {
    const sliderVal = document.getElementById('price-filter').value;
    document.getElementById('price-display').innerText = `₹${parseInt(sliderVal).toLocaleString('en-IN')}`;
}

function applyFilters() {
    const maxPrice = parseInt(document.getElementById('price-filter').value);
    const checkedAirlines = Array.from(document.querySelectorAll('.airline-filter:checked')).map(cb => cb.value);
    const timeFilter = document.querySelector('input[name="time-filter"]:checked').value;

    const filteredFlights = allFlights.filter(flight => {
        const numericPrice = parseInt(flight.price.replace('₹', '').replace(',', ''));
        if (numericPrice > maxPrice) return false;
        if (!checkedAirlines.includes(flight.airline)) return false;
        if (timeFilter === 'morning' && flight.departure.includes('PM')) return false;
        if (timeFilter === 'evening' && flight.departure.includes('AM')) return false;
        return true;
    });

    renderFlights(filteredFlights);
}

function renderFlights(flightsToRender) {
    const resultsList = document.getElementById('flight-results-list');
    document.getElementById('results-count').innerText = `Showing ${flightsToRender.length} flights`;
    
    resultsList.innerHTML = ''; 

    if (flightsToRender.length === 0) {
        resultsList.innerHTML = '<p style="padding: 20px; background: white; border-radius: 10px;">No flights match your filters. Try adjusting them.</p>';
        return;
    }

    flightsToRender.forEach((flight, index) => {
        const flightCard = document.createElement('div');
        flightCard.className = 'flight-card reveal-up';
        flightCard.style.animationDelay = `${index * 0.1}s`;
        
        flightCard.innerHTML = `
            <div class="flight-details">
                <div class="airline-logo">${flight.logo}</div>
                <div class="airline-info">
                    <h4>${flight.airline} <span>${flight.flightNumber}</span></h4>
                    <p class="flight-timing">Departs: ${flight.departure} • Duration: ${flight.duration}</p>
                </div>
            </div>
            <div class="flight-price-action">
                <h3>${flight.price}</h3>
                <button class="btn-book">Select</button>
            </div>
        `;
        resultsList.appendChild(flightCard);
    });
    
    initScrollAnimations();
}

// =========================================
// LOGIN / SIGNUP PAGE LOGIC
// =========================================
let isLogin = true;

// Helper function to display messages on the card instead of alerts
function showAuthMessage(text, type = 'error') {
    const authMsg = document.getElementById('auth-message');
    if (!authMsg) return;
    
    authMsg.style.display = 'block';
    authMsg.innerText = text;
    
    if (type === 'error') {
        authMsg.style.background = 'rgba(231, 76, 60, 0.2)';
        authMsg.style.border = '1px solid rgba(231, 76, 60, 0.5)';
        authMsg.style.color = '#ff6b6b';
    } else {
        authMsg.style.background = 'rgba(46, 204, 113, 0.2)';
        authMsg.style.border = '1px solid rgba(46, 204, 113, 0.5)';
        authMsg.style.color = '#2ecc71';
    }
}

function toggleForm(e) {
    if(e) e.preventDefault();
    isLogin = !isLogin;
    
    const nameGroup = document.getElementById('name-group');
    const title = document.getElementById('form-title');
    const toggleMsg = document.getElementById('toggle-msg');
    const toggleLink = document.getElementById('toggle-link');
    const authBox = document.getElementById('auth-box');
    const submitBtn = document.querySelector('.btn-submit');
    const authMsg = document.getElementById('auth-message');

    // Hide any previous messages when toggling
    if(authMsg) authMsg.style.display = 'none';

    authBox.style.transform = 'rotateY(90deg)';
    
    setTimeout(() => {
        if (isLogin) {
            title.innerText = "Agent Login";
            nameGroup.style.display = "none";
            submitBtn.innerText = "Continue to Portal";
            toggleMsg.innerText = "Don't have an account?";
            toggleLink.innerText = "Sign Up";
        } else {
            title.innerText = "Create Agency Account";
            nameGroup.style.display = "block";
            submitBtn.innerText = "Sign Up Now";
            toggleMsg.innerText = "Already have an account?";
            toggleLink.innerText = "Log In";
        }
        authBox.style.transform = 'rotateY(0deg)';
    }, 300);
}

async function handleAuth(e) {
    e.preventDefault();

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const authMsg = document.getElementById('auth-message');

    // Reset message box state
    authMsg.style.display = 'none';

    if (isLogin) {
        // --- LOGIN FLOW ---
        try {
            const response = await fetch('http://localhost:3000/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const result = await response.json();

            if (result.success) {
                // If login matches CSV perfectly, go to dashboard
                window.location.href = 'dashboard.html';
            } else {
                // Display specific error on the card
                showAuthMessage(result.message, 'error');
            }
        } catch (error) {
            showAuthMessage("Error connecting to server. Is node server.js running?", 'error');
        }
    } else {
        // --- SIGNUP FLOW ---
        const name = document.getElementById('name').value;
        if (!name) return showAuthMessage("Please provide an agency name.", 'error');

        try {
            const response = await fetch('http://localhost:3000/api/signup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password })
            });
            const result = await response.json();

            if (result.success) {
                // Automatically redirect to the dashboard instead of making them login
                showAuthMessage("Account created successfully! Redirecting...", 'success');
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 1000);
            } else {
                // Shows "Company or Email already exists" on the card
                showAuthMessage(result.message, 'error');
            }
        } catch (error) {
            showAuthMessage("Error connecting to server. Is node server.js running?", 'error');
        }
    }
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
    const firstTab = document.querySelector('.nav-menu li.active');
    if (firstTab) {
        switchTab({ target: firstTab }, 'hotels');
    }
}

function switchTab(event, tabName) {
    document.querySelectorAll('.nav-menu li').forEach(li => li.classList.remove('active'));
    if(event && event.target) {
        event.target.classList.add('active');
    }

    const grid = document.getElementById('content-grid');
    if (!grid) return;
    grid.innerHTML = ''; 

    if(tabName === 'packages') {
        grid.innerHTML = `<h2>Package Builder Feature Coming Soon!</h2>`;
        return;
    }

    dashboardData[tabName].forEach((item, index) => {
        const card = document.createElement('div');
        card.className = 'vendor-card reveal-up';
        card.style.animationDelay = `${index * 0.1}s`;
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
    
    initScrollAnimations();
}
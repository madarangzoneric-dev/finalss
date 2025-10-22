// ✅ FINAL SCRIPT.JS - with Loyalty, Modals, AND Slider

document.addEventListener('DOMContentLoaded', () => {

  const navbar = document.querySelector('.navbar');
  const signInModal = document.getElementById('signInModal');
  const joinNowModal = document.getElementById('joinNowModal');
  const signInForm = document.getElementById('signInForm');
  const joinNowForm = document.getElementById('joinNowForm');
  const closeSignInModal = document.getElementById('closeSignInModal');
  const closeJoinNowModal = document.getElementById('closeJoinNowModal');
  const showJoinNow = document.getElementById('showJoinNow');
  const showSignIn = document.getElementById('showSignIn');
  
  // --- ITO ANG NAG-AAYOS NG SLIDER ---
  const slides = document.querySelectorAll('.slide');
  const dots = document.querySelectorAll('.dot');
  let currentSlide = 0;
  let slideInterval;

  function showSlide(n) {
      if (slides.length === 0 || dots.length === 0) return;
      slides.forEach(slide => slide.classList.remove('active'));
      dots.forEach(dot => dot.classList.remove('active'));
      slides[n].classList.add('active');
      dots[n].classList.add('active');
  }

  function nextSlide() {
      if (slides.length === 0) return;
      currentSlide = (currentSlide + 1) % slides.length;
      showSlide(currentSlide);
  }

  if (dots.length > 0) {
      dots.forEach(dot => {
          dot.addEventListener('click', () => {
              currentSlide = parseInt(dot.getAttribute('data-slide'));
              showSlide(currentSlide);
              clearInterval(slideInterval);
              slideInterval = setInterval(nextSlide, 5000);
          });
      });
  }
  
  function startSlider() {
      if (slides.length > 0) {
          slideInterval = setInterval(nextSlide, 5000);
          showSlide(0);
      }
  }
  
  startSlider(); // Umpisahan ang slider
  // --- END OF SLIDER FIX ---


  // --- ACCOUNT ELEMENTS & NAVBAR LOGIC ---
  const navActions = document.querySelector('.nav-actions');

  function updateNavbar() {
    const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));
    
    // Burahin muna ang laman para sigurado
    navActions.innerHTML = ''; 

    // Idagdag ang Cart Icon na laging nandiyan
    navActions.innerHTML += `
        <div class="cart-icon-container">
            <img src="https://api.iconify.design/material-symbols/shopping-cart-outline.svg?color=%234a4a4a" alt="Cart" id="cartIcon">
            <span class="cart-count" id="cartCount">0</span>
        </div>
    `;

    if (loggedInUser) {
        // KUNG LOGGED IN: Idagdag ang user info at logout button
        const pointsKey = `ericsonPoints_${loggedInUser.username}`;
        const userPoints = parseInt(localStorage.getItem(pointsKey)) || 0;

        navActions.innerHTML += `
            <div class="account-display">
                <div class="user-info">
                    <strong>${loggedInUser.email}</strong> 
                    <span class="points-badge">⭐ ${userPoints} pts</span>
                </div>
            </div>
            <button class="btn btn-redeem" id="redeemBtnNav">Redeem</button>
            <button class="btn btn-dark" id="logoutBtnNav">Logout</button>
        `;
    } else {
        // KUNG LOGGED OUT: Idagdag ang Sign In at Join Now buttons
        navActions.innerHTML += `
            <button class="btn btn-light" id="signInBtn">Sign In</button>
            <button class="btn btn-dark" id="joinNowBtn">Join Now</button>
        `;
    }
    
    // I-reattach ang event listeners sa mga bagong gawang buttons
    attachNavButtonListeners();
  }

  function attachNavButtonListeners() {
    const signInBtn = document.getElementById('signInBtn');
    const joinNowBtn = document.getElementById('joinNowBtn');
    const logoutBtnNav = document.getElementById('logoutBtnNav');
    const redeemBtnNav = document.getElementById('redeemBtnNav');

    if (signInBtn) signInBtn.addEventListener('click', () => signInModal.style.display = 'flex');
    if (joinNowBtn) joinNowBtn.addEventListener('click', () => joinNowModal.style.display = 'flex');

    if (logoutBtnNav) {
        logoutBtnNav.addEventListener('click', () => {
            localStorage.removeItem('loggedInUser');
            alert('You have been logged out.');
            location.reload();
        });
    }
    if (redeemBtnNav) {
        redeemBtnNav.addEventListener('click', () => {
            const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));
            if (!loggedInUser) return;
            const key = `ericsonPoints_${loggedInUser.username}`;
            let points = parseInt(localStorage.getItem(key)) || 0;
            if (points < 10) {
                alert(`You need at least 10 points to redeem. You currently have ${points}.`);
                return;
            }
            points -= 10;
            localStorage.setItem(key, points);
            showVoucherPopup();
            updateNavbar();
        });
    }
  }
  
  // --- VOUCHER POP-UP FUNCTION ---
  function showVoucherPopup() {
    const popup = document.createElement('div');
    popup.classList.add('voucher-popup');
    popup.innerHTML = `<div class="voucher-card"><h2>🎉 Free Coffee Voucher</h2><p>Congratulations! You’ve redeemed a <strong>Free Drink</strong>.</p><small>Valid for 1 use only</small><button class="btn btn-primary" id="closeVoucher">OK</button></div>`;
    document.body.appendChild(popup);
    document.getElementById('closeVoucher').addEventListener('click', () => popup.remove());
  }

  // MODAL BEHAVIORS (Pagsara at pagpalit)
  if (closeSignInModal) closeSignInModal.addEventListener('click', () => signInModal.style.display = 'none');
  if (closeJoinNowModal) closeJoinNowModal.addEventListener('click', () => joinNowModal.style.display = 'none');
  if (showJoinNow) showJoinNow.addEventListener('click', (e) => { e.preventDefault(); signInModal.style.display = 'none'; joinNowModal.style.display = 'flex'; });
  if (showSignIn) showSignIn.addEventListener('click', (e) => { e.preventDefault(); joinNowModal.style.display = 'none'; signInModal.style.display = 'flex'; });
  window.addEventListener('click', (e) => {
    if (e.target === signInModal) signInModal.style.display = 'none';
    if (e.target === joinNowModal) joinNowModal.style.display = 'none';
  });

  // LOGIN / REGISTER LOGIC
  if (joinNowForm) {
    joinNowForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('joinUsername').value.trim();
        const email = document.getElementById('joinEmail').value.trim();
        const password = document.getElementById('joinPassword').value;
        const users = JSON.parse(localStorage.getItem('users')) || [];
        const exists = users.some(u => u.email === email || u.username === username);
        if (exists) return alert('Account already exists.');

        users.push({ username, email, password });
        localStorage.setItem('users', JSON.stringify(users));
        localStorage.setItem(`ericsonPoints_${username}`, 0);
        alert('Account created successfully! Please sign in.');
        joinNowModal.style.display = 'none';
        signInModal.style.display = 'flex';
    });
  }

  if (signInForm) {
    signInForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const id = document.getElementById('signInIdentifier').value.trim();
        const pass = document.getElementById('signInPassword').value;
        const users = JSON.parse(localStorage.getItem('users')) || [];
        const user = users.find(u => (u.email === id || u.username === id) && u.password === pass);
        if (user) {
            localStorage.setItem('loggedInUser', JSON.stringify(user));
            alert(`Welcome, ${user.username}!`);
            signInModal.style.display = 'none';
            location.reload();
        } else alert('Invalid credentials.');
    });
  }

  // NAVBAR SCROLL EFFECT
  if (navbar) {
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) navbar.classList.add('scrolled');
        else navbar.classList.remove('scrolled');
    });
  }

  // INITIAL CALLS
  updateNavbar();
});
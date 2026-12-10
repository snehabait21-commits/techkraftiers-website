/* ENQUIRY POPUP: image on the left, form on the right. Opens on every page load. */
(function () {
  var DELAY = 2500;              /* milliseconds after the page loads */
  var ONCE_PER_SESSION = false;  /* true = show only once per visit, false = every page load */
  var WA = '917738415492';
  var IMG = 'images/ChatGPT Image Nov 23, 2026, 10_26_47 AM.png';  /* put your image here */

  var COURSES = [
    'Digital Marketing - Advanced Program',
    'Digital Marketing - Executive Program',
    'Data Science - Advanced Program',
    'Data Science - Executive Program',
    'Full Stack Web Development',
    'Full Stack Java',
    'Python Developer',
    'Cloud Computing',
    'DevOps',
    'RHCSA Linux Administration',
    'German Language',
    'Not sure yet'
  ];
  var PAGE = {
    'dm-advanced': COURSES[0], 'dm-executive': COURSES[1],
    'ds-advanced': COURSES[2], 'ds-executive': COURSES[3]
  };

  if (ONCE_PER_SESSION) { try { if (sessionStorage.getItem('tkp')) return; } catch (e) {} }

  var css =
    '#tkp{position:fixed;inset:0;z-index:99999;display:none;align-items:center;justify-content:center;padding:16px;background:rgba(15,21,36,.62);backdrop-filter:blur(3px)}' +
    '#tkp.open{display:flex;animation:tkpFade .3s ease}' +
    '@keyframes tkpFade{from{opacity:0}to{opacity:1}}' +
    '@keyframes tkpPop{from{opacity:0;transform:translateY(-40px) scale(.96)}to{opacity:1;transform:none}}' +
    '.tkp-box{position:relative;display:grid;grid-template-columns:1fr 1fr;width:min(880px,100%);max-height:92vh;overflow:auto;background:#fff;border-radius:24px;box-shadow:0 30px 80px rgba(0,0,0,.4);animation:tkpPop .5s cubic-bezier(.2,.8,.2,1)}' +
    '.tkp-img{position:relative;display:flex;align-items:center;justify-content:center;padding:26px;background:linear-gradient(160deg,#1e2a4a,#34456b 60%,#4b3a8f);overflow:hidden}' +
    '.tkp-img::before{content:"";position:absolute;width:300px;height:300px;border-radius:50%;background:rgba(245,158,11,.25);filter:blur(50px);top:-60px;left:-60px}' +
    '.tkp-img img{position:relative;width:100%;max-height:420px;object-fit:contain;display:block}' +
    '.tkp-cap{position:absolute;left:22px;right:22px;bottom:20px;color:#fff;font-weight:600;font-size:1.05rem;line-height:1.4;text-align:center;text-shadow:0 2px 10px rgba(0,0,0,.4)}' +
    '.tkp-cap span{color:#f59e0b}' +
    '.tkp-form{padding:34px 32px 28px;background:#fff;color:#1e2a4a}' +
    '.tkp-form h3{margin:0 0 4px;font-size:1.6rem;line-height:1.2;color:#1e2a4a}' +
    '.tkp-form h3 span{color:#7c3aed}' +
    '.tkp-form .tkp-sub{margin:0 0 18px;color:#5b6477;font-size:.95rem}' +
    '.tkp-form label{display:block;margin:12px 0 5px;font-size:.85rem;font-weight:600;color:#1e2a4a}' +
    '.tkp-form input,.tkp-form select{width:100%;box-sizing:border-box;padding:11px 14px;font:inherit;font-size:.95rem;color:#1e2a4a;background:#fff;border:1.5px solid #e3e8f2;border-radius:10px;outline:0;transition:border-color .2s,box-shadow .2s}' +
    '.tkp-form input:focus,.tkp-form select:focus{border-color:#f59e0b;box-shadow:0 0 0 3px rgba(245,158,11,.2)}' +
    '.tkp-go{display:block;width:100%;margin-top:20px;padding:13px;border:0;border-radius:10px;background:#f59e0b;color:#1b1b1b;font:inherit;font-weight:700;font-size:1rem;cursor:pointer;transition:transform .2s,box-shadow .2s}' +
    '.tkp-go:hover{transform:translateY(-2px);box-shadow:0 10px 22px rgba(245,158,11,.4)}' +
    '.tkp-note{margin:12px 0 0;text-align:center;font-size:.8rem;color:#6b7390}' +
    '.tkp-note a{color:#7c3aed;font-weight:600}' +
    '.tkp-x{position:absolute;top:12px;right:14px;z-index:3;width:38px;height:38px;border:0;border-radius:50%;background:rgba(255,255,255,.95);color:#1e2a4a;font-size:1.5rem;line-height:1;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.2);transition:background .2s,color .2s}' +
    '.tkp-x:hover{background:#f59e0b;color:#fff}' +
    '@media(max-width:720px){.tkp-box{grid-template-columns:1fr}.tkp-img{display:none}.tkp-form{padding:30px 22px 24px}}' +
    ':root[data-theme="dark"] .tkp-form{background:#1c2140;color:#fff}' +
    ':root[data-theme="dark"] .tkp-form h3,:root[data-theme="dark"] .tkp-form label{color:#fff}' +
    ':root[data-theme="dark"] .tkp-form .tkp-sub,:root[data-theme="dark"] .tkp-note{color:#b6c0d9}' +
    ':root[data-theme="dark"] .tkp-form input,:root[data-theme="dark"] .tkp-form select{background:#141a33;color:#fff;border-color:#2c3460}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var wrap = document.createElement('div');
  wrap.id = 'tkp';
  wrap.setAttribute('role', 'dialog');
  wrap.setAttribute('aria-modal', 'true');
  wrap.setAttribute('aria-label', 'Enquire now');
  wrap.innerHTML =
    '<div class="tkp-box" data-lenis-prevent>' +
      '<button type="button" class="tkp-x" aria-label="Close">&times;</button>' +
      '<div class="tkp-img"><img src="' + IMG + '" alt="" onerror="this.style.display=\'none\'">' +
        '<div class="tkp-cap">Learn skills. Build projects. <span>Grow your career.</span></div></div>' +
      '<form class="tkp-form" id="tkpF">' +
        '<h3>Start your <span>career</span> today</h3>' +
        '<p class="tkp-sub">Fill in your details and our counsellor will call you back. It opens WhatsApp, so you only need to press send.</p>' +
        '<label for="tkpN">Your name</label><input id="tkpN" required autocomplete="name">' +
        '<label for="tkpP">Phone number</label><input id="tkpP" type="tel" required pattern="[0-9+ ]{10,15}" autocomplete="tel" placeholder="e.g. 98765 43210">' +
        '<label for="tkpC">Interested in</label><select id="tkpC">' + COURSES.map(function (c) { return '<option>' + c + '</option>'; }).join('') + '</select>' +
        '<button class="tkp-go" type="submit">Request a call back</button>' +
        '<p class="tkp-note">Prefer to talk? <a href="tel:+917738415492">Call +91 7738415492</a></p>' +
      '</form>' +
    '</div>';
  document.body.appendChild(wrap);

  var sel = wrap.querySelector('#tkpC');
  var cur = PAGE[document.body.dataset.p];
  if (cur) sel.value = cur;

  function open() {
    if (document.querySelector('dialog[open]')) return;   /* don't stack on top of another popup */
    wrap.classList.add('open');
    document.documentElement.style.overflow = 'hidden';
    setTimeout(function () { var n = wrap.querySelector('#tkpN'); if (n) n.focus(); }, 350);
    if (ONCE_PER_SESSION) { try { sessionStorage.setItem('tkp', '1'); } catch (e) {} }
  }
  function close() {
    wrap.classList.remove('open');
    document.documentElement.style.overflow = '';
  }
  // Close popup when clicking the X button
wrap.querySelector('.tkp-x').addEventListener('click', close);

// Close popup when clicking outside the popup
wrap.addEventListener('click', function (e) {
    if (e.target === wrap) {
        close();
    }
});

// Close popup when pressing Escape
document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && wrap.classList.contains('open')) {
        close();
    }
});

  wrap.querySelector('#tkpF').onsubmit = async function (e) {
    e.preventDefault();

    var name = wrap.querySelector('#tkpN').value.trim();
    var phone = wrap.querySelector('#tkpP').value.trim();
    var course = sel.value;

    var message = 'Interested in course: ' + course;

    var whatsappMessage =
        'Hi Techkraftiers, I would like a call back. Name: ' + name +
        '. Phone: ' + phone +
        '. Interested in: ' + course + '.';

    var submitButton = e.target.querySelector('button[type="submit"]');

    try {
        submitButton.disabled = true;
        submitButton.textContent = 'Submitting...';

        var response = await fetch(
            'https://techkraftiers-backend.onrender.com/api/enquiries',
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    name: name,
                    phone: phone,
                    email: '',
                    subject: course,
                    message: message,
                    blogTitle: ''
                })
            }
        );

        var data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Unable to submit enquiry.');
        }

        window.open(
            'https://wa.me/' + WA + '?text=' + encodeURIComponent(whatsappMessage),
            '_blank'
        );

        alert('Thank you! Your enquiry has been submitted successfully.');
        close();
        e.target.reset();

        if (cur) sel.value = cur;

    } catch (error) {
        console.error('Popup enquiry error:', error);
        alert(error.message || 'Something went wrong. Please try again.');
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = 'Request a call back';
    }
};

  setTimeout(open, DELAY);
})();
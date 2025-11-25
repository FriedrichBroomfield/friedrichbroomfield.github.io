'use strict';



// element toggle function
const elementToggleFunc = function (elem) { elem.classList.toggle("active"); }



// sidebar variables
const sidebar = document.querySelector("[data-sidebar]");
const sidebarBtn = document.querySelector("[data-sidebar-btn]");

// sidebar toggle functionality for mobile
sidebarBtn.addEventListener("click", function () { elementToggleFunc(sidebar); });



// testimonials variables
const testimonialsItem = document.querySelectorAll("[data-testimonials-item]");
const modalContainer = document.querySelector("[data-modal-container]");
const modalCloseBtn = document.querySelector("[data-modal-close-btn]");
const overlay = document.querySelector("[data-overlay]");

// modal variables (may be absent if testimonials are unpublished)
const modalImg = document.querySelector("[data-modal-img]");
const modalTitle = document.querySelector("[data-modal-title]");
const modalText = document.querySelector("[data-modal-text]");

// modal toggle function (guarded)
const testimonialsModalFunc = function () {
  if (!modalContainer || !overlay) return;
  modalContainer.classList.toggle("active");
  overlay.classList.toggle("active");
}

// add click event to all modal items (only runs if items exist)
for (let i = 0; i < testimonialsItem.length; i++) {

  testimonialsItem[i].addEventListener("click", function () {
    if (!modalContainer || !overlay) return;
    const avatar = this.querySelector("[data-testimonials-avatar]");
    const title = this.querySelector("[data-testimonials-title]");
    const text = this.querySelector("[data-testimonials-text]");
    if (modalImg && avatar) { modalImg.src = avatar.src; modalImg.alt = avatar.alt; }
    if (modalTitle && title) modalTitle.innerHTML = title.innerHTML;
    if (modalText && text) modalText.innerHTML = text.innerHTML;

    testimonialsModalFunc();

  });

}

// add click events to modal controls only if they exist
if (modalCloseBtn) modalCloseBtn.addEventListener("click", testimonialsModalFunc);
if (overlay) overlay.addEventListener("click", testimonialsModalFunc);



// custom select variables
const select = document.querySelector("[data-select]");
const selectItems = document.querySelectorAll("[data-select-item]");
const selectValue = document.querySelector("[data-selecct-value]");
const filterBtn = document.querySelectorAll("[data-filter-btn]");

select.addEventListener("click", function () { elementToggleFunc(this); });

// add event in all select items
for (let i = 0; i < selectItems.length; i++) {
  selectItems[i].addEventListener("click", function () {

    let selectedValue = this.innerText.toLowerCase();
    selectValue.innerText = this.innerText;
    elementToggleFunc(select);
    filterFunc(selectedValue);

  });
}

// filter variables
const filterItems = document.querySelectorAll("[data-filter-item]");

const filterFunc = function (selectedValue) {

  for (let i = 0; i < filterItems.length; i++) {

    if (selectedValue === "all") {
      filterItems[i].classList.add("active");
    } else if (selectedValue === filterItems[i].dataset.category) {
      filterItems[i].classList.add("active");
    } else {
      filterItems[i].classList.remove("active");
    }

  }

}

// add event in all filter button items for large screen
let lastClickedBtn = filterBtn[0];

for (let i = 0; i < filterBtn.length; i++) {

  filterBtn[i].addEventListener("click", function () {

    let selectedValue = this.innerText.toLowerCase();
    selectValue.innerText = this.innerText;
    filterFunc(selectedValue);

    lastClickedBtn.classList.remove("active");
    this.classList.add("active");
    lastClickedBtn = this;

  });

}



// contact form variables
const form = document.querySelector("[data-form]");
const formInputs = document.querySelectorAll("[data-form-input]");
const formBtn = document.querySelector("[data-form-btn]");

// add event to all form input field
for (let i = 0; i < formInputs.length; i++) {
  formInputs[i].addEventListener("input", function () {

    // check form validation
    if (form.checkValidity()) {
      formBtn.removeAttribute("disabled");
    } else {
      formBtn.setAttribute("disabled", "");
    }

  });
}



// page navigation variables
const navigationLinks = document.querySelectorAll("[data-nav-link]");
const pages = document.querySelectorAll("[data-page]");

// add event to all nav link
for (let i = 0; i < navigationLinks.length; i++) {
  navigationLinks[i].addEventListener("click", function () {

    for (let i = 0; i < pages.length; i++) {
      if (this.innerHTML.toLowerCase() === pages[i].dataset.page) {
        pages[i].classList.add("active");
        navigationLinks[i].classList.add("active");
        window.scrollTo(0, 0);
      } else {
        pages[i].classList.remove("active");
        navigationLinks[i].classList.remove("active");
      }
    }

  });
}


// handle contact form submit using Formspree
form.addEventListener('submit', async function (e) {
  e.preventDefault();

  // disable button to prevent double submits
  formBtn.setAttribute('disabled', '');

  const formData = new FormData(form);

  try {
    const res = await fetch('https://formspree.io/f/xyzajwon', {
      method: 'POST',
      body: formData,
      headers: { 'Accept': 'application/json' }
    });

    if (res.ok) {
        alert('Message sent. Thank you!');
      form.reset();
      // keep button disabled until user types again; input listeners will re-enable
    } else {
      const data = await res.json();
        alert(data.error || 'Error sending the form. Please try again.');
      formBtn.removeAttribute('disabled');
    }

  } catch (err) {
      alert('Network error. Please try again.');
    formBtn.removeAttribute('disabled');
  }

});


// testimonial submission (saved locally as pending for manual review)
const testimonialForm = document.getElementById('testimonial-form');
if (testimonialForm) {
  testimonialForm.addEventListener('submit', function (e) {
    e.preventDefault();

    const name = testimonialForm.elements['name'].value.trim();
    const role = testimonialForm.elements['role'].value.trim();
    const message = testimonialForm.elements['message'].value.trim();

    if (!name || !message) {
      document.getElementById('testimonial-feedback').textContent = 'Please provide your name and message.';
      return;
    }

    const pending = JSON.parse(localStorage.getItem('pendingTestimonials') || '[]');
    pending.push({ name: name, role: role, message: message, date: new Date().toISOString() });
    localStorage.setItem('pendingTestimonials', JSON.stringify(pending));

    document.getElementById('testimonial-feedback').textContent = 'Thanks — your testimonial has been saved and is pending review.';
    testimonialForm.reset();
  });
}


  /* -----------------------------
     Admin UI: manage pending testimonials
     - Open by visiting `index.html#admin`
     - A password prompt appears. Default password: 'review123' (change in code if desired)
     - Allows Publish / Delete for pending items and Unpublish for published items
     - Published items saved to localStorage under `publishedTestimonials`
     ----------------------------- */

  (function () {
    const ADMIN_HASH = '#admin';
    const ADMIN_PASSWORD = 'review123'; // change this if you want a different local password

    const adminPanel = document.getElementById('admin-panel');
    const adminControls = document.getElementById('admin-controls');
    const adminClose = document.getElementById('admin-close');
    const pendingList = document.getElementById('pending-list');
    const publishedList = document.getElementById('published-list');
    const exportBtn = document.getElementById('export-pending');
    const clearPendingBtn = document.getElementById('clear-pending');
    const seedPendingBtn = document.getElementById('seed-pending');

    if (!adminPanel) return; // nothing to do if admin html isn't present

    const loadPending = () => JSON.parse(localStorage.getItem('pendingTestimonials') || '[]');
    const loadPublished = () => JSON.parse(localStorage.getItem('publishedTestimonials') || '[]');
    const savePending = (arr) => localStorage.setItem('pendingTestimonials', JSON.stringify(arr));
    const savePublished = (arr) => localStorage.setItem('publishedTestimonials', JSON.stringify(arr));

    function renderPending() {
      if (!pendingList) return;
      const pending = loadPending();
      pendingList.innerHTML = '';
      if (pending.length === 0) {
        pendingList.innerHTML = '<li style="color:var(--light-gray);">No pending testimonials.</li>';
        return;
      }

      pending.forEach((t, idx) => {
        const li = document.createElement('li');
        const left = document.createElement('div'); left.style.flex = '1';
        const meta = document.createElement('div'); meta.className = 'admin-item-meta'; meta.textContent = `${t.name}${t.role ? ' — ' + t.role : ''} • ${new Date(t.date).toLocaleString()}`;
        const msg = document.createElement('div'); msg.style.color = 'var(--light-gray)'; msg.textContent = t.message;
        left.appendChild(meta); left.appendChild(msg);

        const actions = document.createElement('div'); actions.className = 'admin-item-actions';
        const publishBtn = document.createElement('button'); publishBtn.className = 'form-btn'; publishBtn.textContent = 'Publish';
        publishBtn.addEventListener('click', () => {
          const published = loadPublished();
          published.push(t);
          savePublished(published);
          const p = loadPending(); p.splice(idx, 1); savePending(p);
          renderPending(); renderPublished();
          if (window.renderPublishedView) window.renderPublishedView();
        });

        const delBtn = document.createElement('button'); delBtn.className = 'form-btn'; delBtn.textContent = 'Delete';
        delBtn.addEventListener('click', () => {
          if (!confirm('Delete this pending testimonial?')) return;
          const p = loadPending(); p.splice(idx, 1); savePending(p); renderPending();
        });

        actions.appendChild(publishBtn); actions.appendChild(delBtn);
        li.appendChild(left); li.appendChild(actions);
        pendingList.appendChild(li);
      });
    }

    function renderPublished() {
      if (!publishedList) return;
      const published = loadPublished();
      publishedList.innerHTML = '';
      if (published.length === 0) {
        publishedList.innerHTML = '<li style="color:var(--light-gray);">No published testimonials.</li>';
        return;
      }

      published.forEach((t, idx) => {
        const li = document.createElement('li');
        const left = document.createElement('div'); left.style.flex = '1';
        const meta = document.createElement('div'); meta.className = 'admin-item-meta'; meta.textContent = `${t.name}${t.role ? ' — ' + t.role : ''} • ${new Date(t.date).toLocaleString()}`;
        const msg = document.createElement('div'); msg.style.color = 'var(--light-gray)'; msg.textContent = t.message;
        left.appendChild(meta); left.appendChild(msg);

        const actions = document.createElement('div'); actions.className = 'admin-item-actions';
        const unpub = document.createElement('button'); unpub.className = 'form-btn'; unpub.textContent = 'Unpublish';
        unpub.addEventListener('click', () => {
          if (!confirm('Unpublish this testimonial?')) return;
          const pub = loadPublished(); pub.splice(idx, 1); savePublished(pub); renderPublished();
          if (window.renderPublishedView) window.renderPublishedView();
        });

        actions.appendChild(unpub);
        li.appendChild(left); li.appendChild(actions);
        publishedList.appendChild(li);
      });
    }

    // Open admin panel when fragment present and correct password provided
    if (location.hash === ADMIN_HASH) {
      setTimeout(() => {
        const pwd = prompt('Admin password:');
        if (pwd === ADMIN_PASSWORD) {
          adminPanel.classList.add('active');
          adminControls.style.display = 'block';
          adminPanel.setAttribute('aria-hidden', 'false');
          renderPending(); renderPublished();
        } else {
          alert('Invalid password');
          try { history.replaceState(null, null, ' '); } catch (e) { location.hash = ''; }
        }
      }, 200);
    }

    if (adminClose) adminClose.addEventListener('click', () => {
      adminPanel.classList.remove('active');
      adminControls.style.display = 'none';
      adminPanel.setAttribute('aria-hidden', 'true');
      try { history.replaceState(null, null, ' '); } catch (e) { location.hash = ''; }
    });

    // Export pending as downloadable JSON file
    if (exportBtn) exportBtn.addEventListener('click', () => {
      const pending = loadPending();
      const blob = new Blob([JSON.stringify(pending, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const ts = new Date().toISOString().slice(0,10);
      a.href = url;
      a.download = `pending-testimonials-${ts}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    });

    // Clear pending with confirmation
    if (clearPendingBtn) clearPendingBtn.addEventListener('click', () => { if (confirm('Clear all pending testimonials?')) { savePending([]); renderPending(); } });

    // Seed sample pending testimonials (for testing)
    if (seedPendingBtn) seedPendingBtn.addEventListener('click', () => {
      const sample = [
        { name: 'Dr. Ana Pérez', role: 'Advisor', message: 'Excellent quantitative skills and clear communication.', date: new Date().toISOString() },
        { name: 'Prof. John Smith', role: 'Supervisor', message: 'Very thorough and reliable researcher.', date: new Date().toISOString() }
      ];
      const pending = loadPending();
      const merged = pending.concat(sample);
      savePending(merged);
      renderPending();
      alert('Inserted sample pending testimonials.');
    });

  })();


// Render published testimonials to the visible testimonials section
window.renderPublishedView = function () {
  const container = document.getElementById('published-testimonials-view');
  if (!container) return;
  const published = JSON.parse(localStorage.getItem('publishedTestimonials') || '[]');
  container.innerHTML = '';
  if (published.length === 0) {
    container.innerHTML = '<li class="testimonials-item" style="color:var(--light-gray)">No testimonials published yet.</li>';
    return;
  }

  published.forEach((t) => {
    const li = document.createElement('li');
    li.className = 'testimonials-item';

    const card = document.createElement('div'); card.className = 'content-card';

    const title = document.createElement('h4'); title.className = 'h4 testimonials-item-title';
    title.textContent = t.name + (t.role ? ' — ' + t.role : '');

    const meta = document.createElement('div'); meta.className = 'admin-item-meta';
    meta.textContent = new Date(t.date).toLocaleDateString();

    const msg = document.createElement('p'); msg.className = 'testimonials-text'; msg.textContent = t.message;

    card.appendChild(title);
    card.appendChild(meta);
    card.appendChild(msg);

    li.appendChild(card);
    container.appendChild(li);
  });

};

// Call on load so published testimonials appear immediately
try { window.renderPublishedView(); } catch (e) { /* ignore if DOM not ready */ }
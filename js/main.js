function initContent() {
  const c = CONFIG;

  const nameEl = document.getElementById("name-3d");
  nameEl.innerHTML = c.name
    .split("")
    .map((ch, i) => {
      const delay = 1.4 + i * 0.06;
      return `<span style="animation-delay:${delay}s">${ch === " " ? "&nbsp;" : ch}</span>`;
    })
    .join("");

  document.getElementById("hero-role").textContent = c.role;
  document.getElementById("about-bio").textContent = c.about.bio;
  document.getElementById("about-photo").src = c.about.photo;
  document.getElementById("about-photo").alt = c.name;

  const skillsEl = document.getElementById("skills");
  skillsEl.innerHTML = c.about.skills
    .map((s, i) => `<span class="skill-tag" style="animation-delay:${0.1 * i}s">${s}</span>`)
    .join("");

  document.getElementById("resume-download").href = c.resume.file;
  document.getElementById("resume-download").download = c.resume.fileName;
  document.getElementById("resume-iframe").src = c.resume.file;

  const expEl = document.getElementById("experience-list");
  expEl.innerHTML = c.experience
    .map(
      (exp, i) => `
    <article class="exp-card" data-tilt style="animation-delay:${i * 0.15}s">
      <img class="exp-logo" src="${exp.logo}" alt="${exp.company} logo" onerror="this.src='https://via.placeholder.com/88?text=Logo'">
      <div>
        <h3 class="exp-company">${exp.company}</h3>
        <p class="exp-role">${exp.role}</p>
        <p class="exp-period">${exp.period}</p>
        <p class="exp-desc">${exp.description}</p>
        <div class="exp-gallery">
          ${exp.images.map((img) => `<img src="${img}" alt="Work" onerror="this.style.display='none'">`).join("")}
        </div>
      </div>
    </article>`
    )
    .join("");

  document.getElementById("link-phone").href = `tel:${c.contact.phone.replace(/\s/g, "")}`;
  document.getElementById("text-phone").textContent = c.contact.phone;
  document.getElementById("link-email").href = `mailto:${c.contact.email}`;
  document.getElementById("text-email").textContent = c.contact.email;
  document.getElementById("link-linkedin").href = c.contact.linkedin;
  document.getElementById("link-github").href = c.contact.github;

  const mailFallback = document.getElementById("mailto-fallback");
  if (mailFallback) {
    mailFallback.href = `mailto:${c.contact.email}`;
    mailFallback.textContent = c.contact.email;
  }

  initContactForm(c.contact, c.name);
  initProjects(c.projects);
  localStorage.setItem("portfolio_projects", JSON.stringify(getVisibleProjects(c.projects)));
  initTypewriter(c.tagline);
}

function getVisibleProjects(projects) {
  if (!projects) return [];
  return projects.filter((p) => p.title && p.title.trim() !== "");
}

function initProjects(projects) {
  const el = document.getElementById("projects-list");
  const section = document.getElementById("projects");
  const navLink = document.querySelector('a[href="#projects"]');
  if (!el) return;

  const visible = getVisibleProjects(projects);

  if (visible.length === 0) {
    if (section) section.style.display = "none";
    if (navLink) navLink.style.display = "none";
    return;
  }

  el.innerHTML = visible
    .map(
      (p, i) => `
    <article class="project-card reveal" data-reveal="up" data-delay="${i % 3}" data-tilt>
      <div class="project-icon">${p.title.charAt(0)}</div>
      <h3 class="project-title">${p.title}</h3>
      <p class="project-desc">${p.description}</p>
      <div class="project-tools">
        ${(p.tools || []).map((t) => `<span class="skill-tag">${t}</span>`).join("")}
      </div>
      <div class="project-actions">
        <a class="btn btn-gold" href="project.html?id=${p.id}">View Project</a>
        ${p.liveLink ? `<a class="btn btn-outline" href="${p.liveLink}" target="_blank" rel="noopener">Live Demo</a>` : `<span class="btn btn-outline btn-disabled">Live Demo — Soon</span>`}
        ${p.githubLink ? `<a class="btn btn-outline" href="${p.githubLink}" target="_blank" rel="noopener">GitHub</a>` : ""}
      </div>
    </article>`
    )
    .join("");
}

function initContactForm(contact, siteName) {
  const form = document.getElementById("contact-form");
  const status = form.querySelector(".form-status");
  const key = contact.web3formsKey;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (!key || key === "PASTE_YOUR_KEY_HERE") {
      status.textContent = "web3formsKey set pannala! index.html-la CONFIG contact section paaru.";
      status.style.color = "#e07070";
      return;
    }

    status.textContent = "Sending...";
    status.style.color = "#c9a962";

    const payload = {
      access_key: key,
      name: form.name.value,
      email: form.email.value,
      message: form.message.value,
      subject: `Portfolio message — ${siteName}`,
      from_name: siteName,
    };

    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (data.success) {
        status.textContent = "Message sent! Un mail check pannunga (Spam folder-um paaru).";
        status.style.color = "#7dcea0";
        form.reset();
      } else {
        throw new Error(data.message || "Failed");
      }
    } catch {
      status.textContent = "Send failed. web3formsKey correct-a irukka nu check pannunga.";
      status.style.color = "#e07070";
    }
  });
}

function initTypewriter(text) {
  const el = document.getElementById("hero-tagline");
  if (!el || !text) return;
  let i = 0;
  const startDelay = 2200;
  setTimeout(() => {
    const tick = () => {
      if (i <= text.length) {
        el.textContent = text.slice(0, i);
        i++;
        setTimeout(tick, 45 + Math.random() * 30);
      }
    };
    tick();
  }, startDelay);
}

function initIntroLoader() {
  const loader = document.getElementById("intro-loader");
  window.addEventListener("load", () => {
    setTimeout(() => {
      loader.classList.add("hide");
      document.body.classList.add("loaded");
      initHeroReveal();
    }, 1400);
  });
}

function initHeroReveal() {
  document.querySelectorAll("#home .reveal").forEach((el) => {
    const delay = (parseInt(el.dataset.delay, 10) || 0) * 150;
    setTimeout(() => el.classList.add("visible"), 1600 + delay);
  });
}

function initScrollReveal() {
  const reveals = document.querySelectorAll(".reveal:not(#home .reveal)");
  const expCards = document.querySelectorAll(".exp-card");

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const delay = (parseInt(entry.target.dataset.delay, 10) || 0) * 120;
        setTimeout(() => entry.target.classList.add("visible"), delay);
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
  );

  reveals.forEach((el) => observer.observe(el));

  const expObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          expObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.2 }
  );
  expCards.forEach((card) => expObserver.observe(card));
}

function initScrollProgress() {
  const bar = document.getElementById("scroll-progress");
  window.addEventListener("scroll", () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = `${(scrollTop / docHeight) * 100}%`;
  });
}

function initCustomCursor() {
  if (window.matchMedia("(max-width: 768px)").matches) return;

  const dot = document.getElementById("cursor-dot");
  const ring = document.getElementById("cursor-ring");
  let mx = 0;
  let my = 0;
  let rx = 0;
  let ry = 0;

  document.addEventListener("mousemove", (e) => {
    mx = e.clientX;
    my = e.clientY;
    dot.style.left = `${mx}px`;
    dot.style.top = `${my}px`;
  });

  function animateRing() {
    rx += (mx - rx) * 0.12;
    ry += (my - ry) * 0.12;
    ring.style.left = `${rx}px`;
    ring.style.top = `${ry}px`;
    requestAnimationFrame(animateRing);
  }
  animateRing();

  document.querySelectorAll("a, button, [data-tilt], .skill-tag").forEach((el) => {
    el.addEventListener("mouseenter", () => ring.classList.add("hover"));
    el.addEventListener("mouseleave", () => ring.classList.remove("hover"));
  });
}

function initMagneticButtons() {
  document.querySelectorAll("[data-magnetic]").forEach((btn) => {
    btn.addEventListener("mousemove", (e) => {
      const r = btn.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      btn.style.transform = `translate(${x * 0.25}px, ${y * 0.25}px)`;
    });
    btn.addEventListener("mouseleave", () => {
      btn.style.transform = "";
    });
  });
}

function initParallax() {
  const items = document.querySelectorAll("[data-parallax]");
  window.addEventListener("scroll", () => {
    const scrollY = window.scrollY;
    items.forEach((el) => {
      const speed = parseFloat(el.dataset.parallax) || 0.05;
      el.style.transform = `translateY(${scrollY * speed}px)`;
    });
  });
}

function initNav() {
  const links = document.querySelectorAll(".nav a");
  const sections = document.querySelectorAll("section[id]");

  links.forEach((a) => {
    a.addEventListener("click", (e) => {
      e.preventDefault();
      document.querySelector(a.getAttribute("href"))?.scrollIntoView({ behavior: "smooth" });
    });
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          links.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === `#${entry.target.id}`));
        }
      });
    },
    { threshold: 0.4 }
  );
  sections.forEach((s) => observer.observe(s));
}

function initResumeModal() {
  const modal = document.getElementById("resume-modal");
  document.getElementById("btn-view-resume").addEventListener("click", () => modal.classList.add("open"));
  document.querySelector(".modal-close").addEventListener("click", () => modal.classList.remove("open"));
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.remove("open");
  });
}

function initNameTilt() {
  const wrap = document.querySelector(".name-3d-wrap");
  const name = document.querySelector(".name-3d");
  if (!wrap || !name) return;

  wrap.addEventListener("mousemove", (e) => {
    const rect = wrap.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    name.style.transform = `rotateX(${-y * 20}deg) rotateY(${x * 20}deg)`;
  });
  wrap.addEventListener("mouseleave", () => {
    name.style.transform = "";
  });
}

function initCardTilt() {
  document.querySelectorAll("[data-tilt]").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(800px) rotateX(${-y * 8}deg) rotateY(${x * 8}deg) translateZ(16px)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });
}

function initThreeBackground() {
  const canvas = document.getElementById("canvas-3d");
  if (!window.THREE) return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 50;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const count = 2500;
  const pos = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 220;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 220;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 120;
    sizes[i] = Math.random() * 1.2 + 0.2;
  }

  const particlesGeom = new THREE.BufferGeometry();
  particlesGeom.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  particlesGeom.setAttribute("size", new THREE.BufferAttribute(sizes, 1));

  const particles = new THREE.Points(
    particlesGeom,
    new THREE.PointsMaterial({
      color: 0xd4af37,
      size: 0.5,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
    })
  );
  scene.add(particles);

  const shapes = [];
  const geoms = [
    new THREE.IcosahedronGeometry(3.5, 0),
    new THREE.OctahedronGeometry(3, 0),
    new THREE.TorusGeometry(2.5, 0.5, 8, 32),
    new THREE.TorusKnotGeometry(2, 0.4, 64, 8),
  ];
  for (let i = 0; i < 12; i++) {
    const mesh = new THREE.Mesh(
      geoms[i % geoms.length],
      new THREE.MeshBasicMaterial({
        color: i % 2 ? 0xd4af37 : 0xc9a962,
        wireframe: true,
        transparent: true,
        opacity: 0.2 + Math.random() * 0.15,
      })
    );
    mesh.position.set((Math.random() - 0.5) * 90, (Math.random() - 0.5) * 70, (Math.random() - 0.5) * 50);
    mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
    scene.add(mesh);
    shapes.push({ mesh, speed: 0.001 + Math.random() * 0.003, offset: Math.random() * Math.PI * 2 });
  }

  const ringGeom = new THREE.TorusGeometry(18, 0.08, 8, 100);
  const ring = new THREE.Mesh(
    ringGeom,
    new THREE.MeshBasicMaterial({ color: 0xd4af37, transparent: true, opacity: 0.15 })
  );
  ring.rotation.x = Math.PI / 2;
  scene.add(ring);

  let mouseX = 0;
  let mouseY = 0;
  document.addEventListener("mousemove", (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  function animate() {
    requestAnimationFrame(animate);
    const t = Date.now() * 0.001;
    particles.rotation.y += 0.0005;
    particles.rotation.x += 0.0002;
    ring.rotation.z += 0.002;
    shapes.forEach(({ mesh, speed, offset }) => {
      mesh.rotation.x += speed;
      mesh.rotation.y += speed * 1.3;
      mesh.position.y += Math.sin(t + offset) * 0.012;
    });
    camera.position.x += (mouseX * 12 - camera.position.x) * 0.03;
    camera.position.y += (-mouseY * 12 - camera.position.y) * 0.03;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initContent();
  initIntroLoader();
  initScrollReveal();
  initScrollProgress();
  initCustomCursor();
  initMagneticButtons();
  initParallax();
  initNav();
  initResumeModal();
  initNameTilt();
  initCardTilt();
  initThreeBackground();
});

/* BarberPro authentication and first-time user experience */
(() => {
  "use strict";

  const db = window.supabase.createClient(
    "https://plokfuphzuyqtlbkjchp.supabase.co",
    "sb_publishable_0uV82cRokH-vR61SZWBE1g_ykq8iBCH",
    {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
        flowType: "pkce"
      }
    }
  );

  window.barberProSupabase = db;
  const ADMIN = "00969825-e0d5-4a9b-9b83-81ec1bce6063";
  const $ = id => document.getElementById(id);

  function show(id, message, success = false, html = false) {
    const element = $(id);
    if (!element) return;
    element.className = "form-message bp-auth-feedback" + (success ? " is-success" : " is-error");
    if (html) element.innerHTML = message;
    else element.textContent = message;
  }

  function safeReturnTarget() {
    const target = new URLSearchParams(window.location.search).get("returnTo");
    return target && !target.startsWith("/") && !target.includes("..") && !target.includes(":")
      ? target
      : "dashboard.html";
  }

  function destinationFor(user) {
    return user?.id === ADMIN ? "admin/admin-dashboard.html" : safeReturnTarget();
  }

  function redirectSignedInUser(user) {
    if (!user) return;
    const destination = destinationFor(user);
    if (!window.location.pathname.endsWith(destination)) {
      window.location.replace(new URL(destination, window.location.href).href);
    }
  }

  function installPasswordVisibility() {
    ["loginPassword", "signupPassword"].forEach(id => {
      const input = $(id);
      if (!input || input.dataset.visibilityReady === "true") return;
      input.dataset.visibilityReady = "true";

      const wrapper = document.createElement("div");
      wrapper.className = "bp-password-wrap";
      input.parentNode.insertBefore(wrapper, input);
      wrapper.appendChild(input);

      const toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = "bp-password-toggle";
      toggle.setAttribute("aria-label", "Show password");
      toggle.setAttribute("aria-pressed", "false");
      toggle.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"></path><circle cx="12" cy="12" r="3"></circle></svg><span>Show</span>';
      wrapper.appendChild(toggle);

      toggle.addEventListener("click", () => {
        const reveal = input.type === "password";
        input.type = reveal ? "text" : "password";
        toggle.setAttribute("aria-pressed", String(reveal));
        toggle.setAttribute("aria-label", reveal ? "Hide password" : "Show password");
        toggle.innerHTML = reveal
          ? '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 3l18 18M10.6 5.2A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.1 3.8M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7c1.5 0 2.8-.4 4-1"></path><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"></path></svg><span>Hide</span>'
          : '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"></path><circle cx="12" cy="12" r="3"></circle></svg><span>Show</span>';
      });
    });
  }

  function installSignupNavigation() {
    const disclosure = document.querySelector(".signup-disclosure");
    const summary = disclosure?.querySelector("summary");
    if (summary) {
      summary.setAttribute("aria-label", "Open the create account form");
      summary.addEventListener("click", () => {
        window.setTimeout(() => {
          if (disclosure.open) $("signupName")?.focus({ preventScroll: true });
        }, 0);
      });
    }
  }

  installPasswordVisibility();
  installSignupNavigation();

  $("loginForm")?.addEventListener("submit", async event => {
    event.preventDefault();
    const button = $("loginButton");
    button.disabled = true;
    show("loginMessage", "Signing you in securely…", true);

    try {
      const { data, error } = await db.auth.signInWithPassword({
        email: $("loginEmail").value.trim(),
        password: $("loginPassword").value
      });
      if (error) throw error;
      redirectSignedInUser(data.user);
    } catch (error) {
      show("loginMessage", error.message || "We couldn't sign you in. Please check your details and try again.");
    } finally {
      button.disabled = false;
    }
  });

  $("signupForm")?.addEventListener("submit", async event => {
    event.preventDefault();
    const button = $("signupButton");
    button.disabled = true;
    show("signupMessage", "Creating your BarberPro account…", true);

    try {
      const email = $("signupEmail").value.trim();
      const returnUrl = new URL("./", window.location.href).href;
      const { data, error } = await db.auth.signUp({
        email,
        password: $("signupPassword").value,
        options: {
          data: {
            full_name: $("signupName").value.trim(),
            phone: $("signupPhone").value.trim()
          },
          emailRedirectTo: returnUrl
        }
      });

      if (error) throw error;

      if (data.session) {
        redirectSignedInUser(data.user);
        return;
      }

      show(
        "signupMessage",
        ' <strong>One last step — verify your email address.</strong><span>We sent a confirmation link to <strong>' +
          email.replace(/[&<>"]/g, character => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[character])) +
          '</strong>. Open Gmail, find the BarberPro email and tap <strong>Confirm your email</strong>. That link will bring you straight back to the BarberPro website.</span><a class="bp-gmail-link" href="https://mail.google.com/" target="_blank" rel="noopener">OPEN GMAIL <span aria-hidden="true">↗</span></a><span class="bp-email-tip">If you cannot see it, check your Spam or Promotions folder.</span>',
        true,
        true
      );
      $("signupMessage")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    } catch (error) {
      show("signupMessage", error.message || "We couldn't create your account. Please try again.");
    } finally {
      button.disabled = false;
    }
  });

  db.auth.onAuthStateChange((event, session) => {
    if (event === "SIGNED_IN" && session?.user) {
      redirectSignedInUser(session.user);
    }
  });

  db.auth.getSession().then(({ data, error }) => {
    if (error) {
      console.error("BarberPro session check:", error);
      return;
    }
    if (data.session?.user) redirectSignedInUser(data.session.user);
  });
})();

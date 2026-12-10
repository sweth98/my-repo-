/* CanPlus – unified sidebar + Partners / Contact Us experience.
   Drop-in module for canplus.io: include canplus-sidebar.css and this file.
   Component-based vanilla JS (no build step, no dependencies, no page reloads).
   Routes (hash based, so no server routes or standalone pages are created):
     #/partners  #/partners/sales|technology|content
     #/contact   #/contact/demo|product|technical|general                    */
(function () {
  'use strict';
  if (window.__cpSidebar) return;
  window.__cpSidebar = true;

  /* ------------------------------------------------------------------ utils */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var ICON = {
    handshake: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17.5" cy="9" r="2.5"/><path d="M17 14.5a5 5 0 0 1 4.5 5"/>',
    chip: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M9 8h6"/>',
    play: '<rect x="3" y="4" width="18" height="14" rx="3"/><path d="m10 8.5 5 2.5-5 2.5z"/><path d="M8 21h8"/>',
    building: '<path d="M4 21V7l8-4 8 4v14"/><path d="M9 21v-5h6v5M9 10h.01M15 10h.01M9 13h.01M15 13h.01"/>',
    server: '<rect x="3" y="4" width="18" height="6" rx="2"/><rect x="3" y="14" width="18" height="6" rx="2"/><path d="M7 7h.01M7 17h.01"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>'
  };
  var icon = function (n) { return '<svg class="cp-ic" viewBox="0 0 24 24" aria-hidden="true">' + ICON[n] + '</svg>'; };
  var arrowSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON.arrow + '</svg>';

  /* ---------------------------------------------------------------- content */
  var ROUTES_NAV = [
    { id: 'home', label: 'Home', href: '/' },
    { id: 'product', label: 'Product', items: [
      ['Overview', '/'], ['Features', '/platform/core-lms'], ['AI Tools', '/ai'],
      ['Integrations', '/platform/integrations'], ['Deployment', '/platform/deployment'], ['Security', '/security']] },
    { id: 'solutions', label: 'Solutions', items: [
      ['Higher Education', '/solutions/higher-education'], ['Enterprise & Workforce', '/solutions/enterprise-training'],
      ['Government & Public Sector', '/solutions/government'], ['K–12 Education', '/solutions/k12'],
      ['Training Providers', '/solutions/training-providers']] },
    { id: 'resources', label: 'Resources', items: [
      ['News & Updates', '/resources/whats-new'], ['Case Studies', '/resources/customer-stories'],
      ['Help Center', '/resources/docs'], ['Blogs', '/resources/blog']] },
    { id: 'partners', label: 'Partners', feature: true, route: 'partners', items: [
      ['Sales Partnership', 'partners/sales'], ['Technology Partnership', 'partners/technology'], ['Content Partnership', 'partners/content']] },
    { id: 'contact', label: 'Contact Us', feature: true, route: 'contact', items: [
      ['Book a Demo', 'contact/demo'], ['Product & Solutions Enquiry', 'contact/product'],
      ['Technical & Deployment Enquiry', 'contact/technical'], ['General Enquiry', 'contact/general']] }
  ];

  var PARTNER_FORM_TYPES = { sales: 'Sales Partnership', technology: 'Technology Partnership', content: 'Content Partnership' };

  var PARTNERS = {
    sales: {
      cls: 't-sales', ic: 'handshake', name: 'Sales Partnership',
      blurb: 'Help organisations discover better ways to manage learning, training and digital education in your region.',
      title: 'Sales Partnership – Grow Together. Reach Further.',
      intro: 'Help organisations discover better ways to manage learning, training and digital education. Through our sales partnership programme, CanPlus works with regional business partners, resellers and solution providers to bring our learning platform to more organisations.',
      who: ['Regional resellers and distributors.', 'Education technology solution providers.', 'IT consulting and business advisory companies.', 'System integrators with established customer relationships.', 'Organisations serving universities, enterprises and government institutions.'],
      workH: 'How We Can Work Together',
      work: [['Regional Market Development', 'Introduce CanPlus to institutions and organisations in your region. Help us understand local requirements and identify opportunities.'],
        ['Joint Customer Engagement', 'Collaborate with our team to understand customer needs, arrange product demonstrations and present suitable solutions.'],
        ['Solution Reselling', 'Explore opportunities to include CanPlus within your existing technology and education solution portfolio.'],
        ['Market Development', 'Work together on regional awareness, customer engagement, events and business development activities.']],
      whyH: 'Why Work With CanPlus?',
      why: ['Access to a flexible enterprise learning platform.', 'Opportunities across education, government and enterprise markets.', 'Product demonstrations and sales enablement.', 'Collaboration with the CanPlus team.', 'Opportunities to build long-term customer relationships.'],
      cta: 'Interested in becoming a Sales Partner?', btn: 'Apply for Sales Partnership'
    },
    technology: {
      cls: 't-tech', ic: 'chip', name: 'Technology Partnership',
      blurb: 'Connect technologies, infrastructure and tools so learning environments work together.',
      title: 'Technology Partnership – Connect. Integrate. Innovate.',
      intro: 'Modern learning environments depend on more than just an LMS. They require connected technologies, reliable infrastructure and tools that work together. CanPlus collaborates with technology companies to create a more integrated learning ecosystem.',
      who: ['Cloud infrastructure providers.', 'AI and automation companies.', 'Software development companies.', 'System integrators.', 'Cybersecurity and infrastructure specialists.', 'Education technology companies.'],
      workH: 'Areas of Collaboration',
      work: [['Cloud & Infrastructure', 'Explore deployment and infrastructure solutions across AWS, Microsoft Azure, Google Cloud and private cloud environments.'],
        ['AI & Intelligent Learning', 'Explore opportunities to integrate AI-powered capabilities that support course creation, learner assistance, content discovery and educational workflows.'],
        ['Platform Integrations', 'Connect CanPlus with existing institutional tools through APIs, LTI 1.3, SSO and other supported integration standards.'],
        ['Technical Solutions', 'Collaborate on deployment, system architecture, security, infrastructure management and enterprise technology requirements.'],
        ['Hands-on Learning Environments', 'Explore integrations with technical lab environments, including cloud and practical learning solutions such as ZenAWS.']],
      whyH: 'What Technology Partners Gain',
      why: ['Opportunities to extend their technology into learning environments.', 'Collaboration on integrated solutions.', 'Access to a wider education and enterprise ecosystem.', 'Technical discussions and integration opportunities.', 'Joint solution development possibilities.'],
      cta: 'Have a Technology We Can Build With?', btn: 'Explore Technology Partnership'
    },
    content: {
      cls: 't-content', ic: 'book', name: 'Content Partnership',
      blurb: 'Turn specialist knowledge into learning experiences delivered through digital learning environments.',
      title: 'Content Partnership – Turn Knowledge Into Learning Experiences.',
      intro: 'Great learning begins with valuable knowledge. CanPlus works with educational organisations, subject matter experts and content creators to make meaningful learning resources accessible through digital learning environments.',
      who: ['Educational institutions.', 'Online course creators.', 'Subject matter experts.', 'Professional training organisations.', 'Certification and assessment providers.', 'Educational publishers.', 'Industry knowledge partners.'],
      workH: 'Areas of Collaboration',
      work: [['Course Development', 'Create structured online courses and educational programmes that can be delivered through the CanPlus learning environment.'],
        ['Industry-Specific Training', 'Bring specialist knowledge in areas such as technology, business, professional development and technical education.'],
        ['Learning Resources', 'Collaborate on educational videos, presentations, reading materials, assessments and interactive learning resources.'],
        ['Professional Learning', 'Develop programmes that help learners and professionals build relevant knowledge and practical skills.'],
        ['Digital Learning Experiences', 'Explore new ways to deliver engaging learning through video, assessments, credentials and structured learning pathways.']],
      whyH: 'Why Collaborate With CanPlus?',
      why: ['Bring your educational content into a digital learning environment.', 'Explore new learning delivery formats.', 'Support institutional and professional learning.', 'Collaborate with a connected learning ecosystem.', 'Make specialist knowledge more accessible.'],
      cta: 'Have Knowledge Worth Sharing?', btn: 'Become a Content Partner'
    }
  };

  var WHY = [
    ['Flexible Deployment', 'Support organisations that need deployment flexibility across on-premises, private cloud, public cloud and managed environments.'],
    ['Connected Learning', 'Bring learning management, assessments, AI, video learning, credentials and integrations into one connected ecosystem.'],
    ['Enterprise-Ready Technology', 'Support organisations with specific requirements around infrastructure, governance, data control and integrations.'],
    ['Shared Growth', 'Build meaningful collaborations around regional markets, technology capabilities and educational expertise.']
  ];

  /* Ecosystem. Regional partners and partner products come from the live canplus.io homepage.
     The four ecosystem labels were supplied in the brief; they are shown as text, never as logos,
     and no formal relationship is implied. */
  var ECO_BRIEF = [
    ['AWS', 'AWS', 'Cloud Partner', 'Cloud deployment is supported in the customer’s agreed AWS, Azure, GCP or equivalent environment.'],
    ['Cv', 'Canvas', 'Technology ecosystem compatibility', 'Standards-based integration (LTI 1.3, QTI, SCORM, SSO) for interoperability.'],
    ['SI', 'Regional System Integrators', 'Implementation Partners', 'Implementation and delivery support in regional markets.'],
    ['EN', 'EdTech Networks', 'Education Partners', 'Education and learning-technology communities.']
  ];
  var ECO_LIVE = [
    ['TT', 'Taashee Tech Labs', 'India'], ['TL', 'TAC Legacy', 'Malaysia'],
    ['VT', 'Velora Technology Limited', 'Greater China'], ['RN', 'Rogue Nexus', 'Australia & New Zealand']
  ];

  var STEPS = [['Tell Us About Your Organisation', 'Share who you are, where you operate and what you do.'],
    ['Choose Your Partnership Area', 'Sales, Technology or Content – whichever best describes your organisation.'],
    ['Explore Collaboration Opportunities', 'Discuss where CanPlus and your organisation can work well together.'],
    ['Discuss the Next Steps With Our Team', 'Agree how to move forward together.']];

  var CONTACTS = {
    demo: { ic: 'play', name: 'Book a Demo', blurb: 'See learning management, AI-powered learning and deployment options in action.' },
    product: { ic: 'building', name: 'Product & Solutions Enquiry', blurb: 'Find the right CanPlus capabilities for your sector and learning goals.' },
    technical: { ic: 'server', name: 'Technical & Deployment Enquiry', blurb: 'Plan deployment, integrations, migration, security and infrastructure.' },
    general: { ic: 'mail', name: 'General Enquiry', blurb: 'Ask a question, explore a collaboration or tell us what you need.' }
  };

  var DEMO_EXPLORE = [['Learning Management', 'See how courses, assessments, grading and learner activities can be managed in one environment.'],
    ['AI-Powered Learning', 'Explore how AI Course Builder and AI Buddy can support course creation and learner assistance.'],
    ['Learning Analytics', 'Understand how learning insights can help institutions monitor progress and make informed decisions.'],
    ['Digital Learning Experiences', 'Explore video learning, credentials, course discovery and other connected platform capabilities.'],
    ['Deployment Flexibility', 'Understand the deployment options available for your organisation, including on-premises, private cloud and public cloud.']];

  var SOLUTIONS = [['Higher Education', 'Support universities and colleges with structured digital learning, assessments, course management and institutional learning environments.', '/solutions/higher-education'],
    ['Enterprise & Workforce Learning', 'Deliver employee training, professional development and organisational learning programmes.', '/solutions/enterprise-training'],
    ['Government & Public Sector', 'Explore controlled learning environments designed around institutional infrastructure, governance and data requirements.', '/solutions/government'],
    ['K–12 Education', 'Support schools and educational systems with organised digital learning experiences.', '/solutions/k12'],
    ['Training Providers', 'Deliver professional courses, technical training and structured learning programmes.', '/solutions/training-providers']];

  /* descriptions are taken from the live canplus.io navigation / pages */
  var CAPS = [['CanPlus LMS', 'Courses, assessment, grading and administration.', '/platform/core-lms'],
    ['AI Course Builder', 'Build and publish with instructor approval. (Also referred to as AI Module Builder.)', '/ai/course-builder'],
    ['AI Buddy', 'Guarded study support for learners.', '/ai/ai-buddy'],
    ['CanPlus Stage', 'Interactive video and media learning.', '/platform/stage'],
    ['CanPlus Credentials', 'Badges, certificates and pathways.', '/platform/credentials'],
    ['CanPlus Catalogue', 'Discovery, paid learning and micro-credentials.', '/platform/catalogue'],
    ['ZenAWS integration', 'Browser-based remote labs for cloud, GPU, AI/ML, cybersecurity and technical learning.', '/marketplace'],
    ['Integrations and APIs', 'Standards, APIs and enterprise systems.', '/platform/integrations']];

  var TECH = [['On-Premises Deployment', 'Run CanPlus within your organisation’s own infrastructure, with greater control over hosting and data location.'],
    ['Cloud Deployment', 'Explore deployment options across AWS, Azure, Google Cloud and private cloud environments.'],
    ['Managed Deployment', 'Discuss managed deployment options for organisations that prefer support with infrastructure operations and platform management.'],
    ['Integrations & Migration', 'Explore how CanPlus can work with your existing systems through APIs, SSO, LTI and supported learning technology standards.'],
    ['Security & Infrastructure', 'Discuss your organisation’s infrastructure, security, governance and data residency requirements.']];

  var FAQ = [['What is CanPlus?', 'CanPlus is a learning management and digital learning platform designed to help educational institutions and organisations manage, deliver and improve learning experiences.'],
    ['Who is CanPlus designed for?', 'CanPlus supports universities, colleges, K–12 institutions, enterprises, government organisations and training providers.'],
    ['Where can CanPlus be deployed?', 'CanPlus offers deployment options including on-premises, private cloud, public cloud and managed environments, depending on organisational requirements.'],
    ['Can CanPlus integrate with existing systems?', 'CanPlus supports integration capabilities such as APIs, LTI 1.3, SSO and other supported standards.'],
    ['How can I see the platform?', 'You can submit a demo request through this page and our team can arrange a product discussion.'],
    ['How can I become a CanPlus partner?', 'Select Partners in the website navigation and choose the partnership category that best describes your organisation.']];

  var COUNTRY = ['Country / Region'];

  /* ------------------------------------------------------------ form config */
  var F = {
    name: { n: 'name', l: 'Full Name', t: 'text', req: 1, ac: 'name' },
    email: { n: 'email', l: 'Work Email', t: 'email', req: 1, ac: 'email' },
    org: { n: 'organisation', l: 'Organisation', t: 'text', req: 1, ac: 'organization' },
    orgOpt: { n: 'organisation', l: 'Organisation', t: 'text', ac: 'organization' },
    country: { n: 'country', l: 'Country / Region', t: 'text', req: 1, ac: 'country-name' }
  };
  var FORMS = {
    partner: {
      type: 'partner_enquiry', title: 'Let’s Start a Partnership Conversation.', btn: 'Submit Partnership Enquiry',
      note: 'Tell us about your organisation and the partnership area you are interested in.',
      ok: ['Thank you for contacting CanPlus.', 'Your partnership enquiry has been received. Our team will review it and get back to you.'],
      rows: [[F.name, F.email], [F.org, { n: 'organisation_website', l: 'Website', t: 'url', ph: 'https://', req: 1, ac: 'url' }], [F.country, {
        n: 'partnership_category', l: 'Partnership Category', t: 'select', req: 1, opts: ['Sales Partnership', 'Technology Partnership', 'Content Partnership'] }],
      [{ n: 'organisation_description', l: 'Organisation Description', t: 'textarea', req: 1, min: 20 }],
      [{ n: 'areas_of_interest', l: 'Areas of Interest', t: 'textarea', req: 1 }],
      [{ n: 'additional_information', l: 'Additional Information', t: 'textarea', opt: 1 }]]
    },
    demo: {
      type: 'demo_request', title: 'Request a Demo', btn: 'Request a Demo',
      note: 'Share your requirements and our team will connect with you to discuss a suitable product demonstration.',
      ok: ['Thank you for contacting CanPlus.', 'Your demo request has been received. Our team will review it and connect with you to discuss a suitable product demonstration.'],
      rows: [[F.name, F.email], [F.org, F.country], [{ n: 'organisation_type', l: 'Organisation Type', t: 'select', req: 1,
        opts: ['Higher Education', 'Enterprise & Workforce Learning', 'Government & Public Sector', 'K–12 Education', 'Training Provider', 'Other'] },
      { n: 'number_of_learners', l: 'Number of Learners', t: 'text', opt: 1, ph: 'e.g. 5,000' }],
      [{ n: 'areas_to_explore', l: 'Areas You Would Like to Explore', t: 'checks', req: 1, opts: DEMO_EXPLORE.map(function (x) { return x[0]; }) }],
      [{ n: 'additional_requirements', l: 'Additional Requirements', t: 'textarea', opt: 1 }]]
    },
    product: {
      type: 'product_enquiry', title: 'Tell Us What You Need', btn: 'Discuss Your Requirements',
      note: 'Tell us what you’re looking to achieve, and we’ll help you explore the relevant CanPlus capabilities.',
      ok: ['Thank you for contacting CanPlus.', 'Your enquiry has been received. Our team will review your requirements and get back to you.'],
      rows: [[F.name, F.email], [F.org, F.country], [{ n: 'solution_of_interest', l: 'Solution of Interest', t: 'select', req: 1,
        opts: SOLUTIONS.map(function (s) { return s[0]; }).concat(['Not sure yet']) }],
      [{ n: 'requirements', l: 'Describe Your Requirements', t: 'textarea', req: 1, min: 10 }]]
    },
    technical: {
      type: 'technical_enquiry', title: 'Request a Technical Consultation', btn: 'Request Technical Consultation',
      note: 'Describe your environment and requirements so our team can explore the technical possibilities with you.',
      ok: ['Thank you for contacting CanPlus.', 'Your technical enquiry has been received. Our team will review your requirements and get back to you.'],
      rows: [[F.name, F.email], [F.org, F.country], [{ n: 'current_lms', l: 'Current LMS', t: 'text', opt: 1 }, {
        n: 'preferred_deployment', l: 'Preferred Deployment Model', t: 'select', req: 1,
        opts: ['On-Premises', 'AWS', 'Azure', 'GCP', 'Private Cloud', 'Managed Deployment', 'Not Sure Yet'] }],
      [{ n: 'technical_area', l: 'Technical Area of Interest', t: 'select', req: 1, opts: ['On-Premises Deployment', 'Cloud Deployment', 'Managed Deployment', 'Integrations & Migration', 'Security & Infrastructure'] }],
      [{ n: 'technical_requirements', l: 'Describe Your Technical Requirements', t: 'textarea', req: 1, min: 10 }]]
    },
    general: {
      type: 'general_enquiry', title: 'Send Us a Message', btn: 'Send Message',
      ok: ['Thank you for contacting CanPlus.', 'Your message has been received. Our team will review your enquiry and get back to you.'],
      rows: [[F.name, F.email], [F.orgOpt, F.country], [{ n: 'subject', l: 'Subject', t: 'text', req: 1 }], [{ n: 'message', l: 'Your Message', t: 'textarea', req: 1, min: 10 }]]
    }
  };

  /* ------------------------------------------------------------- components */
  /* ReusableForm / PartnerEnquiryForm / ContactForm */
  var uid = 0;
  function ReusableForm(key, opts) {
    var c = FORMS[key], id = 'cpf' + (++uid), h = '';
    c.rows.forEach(function (row) {
      var two = row.length > 1;
      h += '<div class="' + (two ? 'row' : '') + '">' + row.map(function (f) { return Field(f, id); }).join('') + '</div>';
    });
    var head = (opts && opts.wrap) ? '<h3 id="' + id + '-h">' + esc(c.title) + '</h3>' + (c.note ? '<p class="cp-formnote">' + esc(c.note) + '</p>' : '') : '';
    return '<div class="' + ((opts && opts.wrap) ? 'cp-formwrap' : 'cp-formwrap') + '" data-form-wrap="' + key + '" id="cp-form-' + key + '">' + head +
      '<form class="cp-form" novalidate method="post" action="/forms/submit.php" data-cp-form="' + key + '" data-type="' + c.type + '" aria-label="' + esc(c.title) + '">' +
      '<div class="cp-status error" role="alert" tabindex="-1"></div>' + h +
      '<div class="cp-hp" aria-hidden="true"><label>Leave this field empty<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>' +
      '<input type="hidden" name="form_type" value="' + c.type + '"><input type="hidden" name="source_page" value="">' +
      '<button class="cp-btn" type="submit">' + esc(c.btn) + ' ' + arrowSvg + '</button>' +
      (key === 'demo' ? '<p class="cp-formnote" style="margin:14px 0 0">' + esc(c.note) + '</p>' : '') + '</form>' +
      '<div class="cp-success" role="status" tabindex="-1"><div class="cp-tick"><svg viewBox="0 0 24 24" aria-hidden="true">' + ICON.check + '</svg></div>' +
      '<h3>' + esc(c.ok[0]) + '</h3><p>' + esc(c.ok[1]) + '</p><button class="cp-btn ghost" type="button" data-cp-again>Send another enquiry</button></div></div>';
  }
  function Field(f, fid) {
    var id = fid + '-' + f.n, err = id + '-e', req = f.req ? ' required aria-required="true"' : '';
    var lab = esc(f.l) + (f.opt ? ' <span class="opt">(optional)</span>' : '');
    var ctl = '';
    if (f.t === 'select') {
      ctl = '<select id="' + id + '" name="' + f.n + '"' + req + ' aria-describedby="' + err + '"><option value="">Select…</option>' + f.opts.map(function (o) { return '<option>' + esc(o) + '</option>'; }).join('') + '</select>';
    } else if (f.t === 'textarea') {
      ctl = '<textarea id="' + id + '" name="' + f.n + '" rows="4"' + req + ' aria-describedby="' + err + '"' + (f.min ? ' data-min="' + f.min + '"' : '') + '></textarea>';
    } else if (f.t === 'checks') {
      return '<fieldset class="cp-field" data-checks="' + f.n + '"' + (f.req ? ' data-req="1"' : '') + '><legend>' + lab + '</legend><div class="cp-checkgrid">' +
        f.opts.map(function (o) { return '<label class="cp-check"><input type="checkbox" name="' + f.n + '" value="' + esc(o) + '"> ' + esc(o) + '</label>'; }).join('') +
        '</div><p class="cp-err" id="' + err + '"></p></fieldset>';
    } else {
      ctl = '<input id="' + id + '" name="' + f.n + '" type="' + f.t + '"' + req + (f.ph ? ' placeholder="' + esc(f.ph) + '"' : '') + (f.ac ? ' autocomplete="' + f.ac + '"' : '') + ' aria-describedby="' + err + '"' + (f.t === 'url' ? ' inputmode="url"' : '') + '>';
    }
    return '<div class="cp-field"><label for="' + id + '">' + lab + '</label>' + ctl + '<p class="cp-err" id="' + err + '"></p></div>';
  }

  function List(items, cls) { return '<ul class="' + (cls || 'cp-checks') + '">' + items.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul>'; }
  function Feature(title, text, n) {
    return '<div class="cp-mini"><span class="n">' + n + '</span><h4>' + esc(title) + '</h4><p>' + esc(text) + '</p></div>';
  }
  function ExpandCard(group, key, c, extra) {
    var tech = extra || '';
    return '<button type="button" class="cp-card ' + (c.cls || '') + '" data-cp-card="' + group + '/' + key + '" aria-expanded="false" aria-controls="cp-p-' + group + '-' + key + '">' +
      '<span class="cp-ico">' + icon(c.ic) + '</span><h3>' + esc(c.name) + '</h3><p>' + esc(c.blurb) + '</p>' +
      '<span class="cp-card-foot"><span>View details</span><span class="cp-chev" aria-hidden="true"></span></span></button>';
  }
  function Panel(group, key, inner) {
    return '<div class="cp-panel" id="cp-p-' + group + '-' + key + '" data-cp-panel="' + group + '/' + key + '" role="region" aria-labelledby="cp-h-' + group + '-' + key + '"><div class="cp-pin"><div class="cp-detail">' + inner + '</div></div></div>';
  }
  function Partnership(key) {
    var p = PARTNERS[key];
    return '<div class="cp-eyebrow">' + esc(p.name) + '</div><h2 id="cp-h-partners-' + key + '" tabindex="-1">' + esc(p.title) + '</h2><p class="cp-lede">' + esc(p.intro) + '</p>' +
      '<h3 class="cp-sub-h">Who Can Participate?</h3>' + List(p.who) +
      '<h3 class="cp-sub-h">' + esc(p.workH) + '</h3><div class="cp-steps4">' + p.work.map(function (w, i) { return Feature(w[0], w[1], i + 1); }).join('') + '</div>' +
      '<h3 class="cp-sub-h">' + esc(p.whyH) + '</h3>' + List(p.why) +
      '<div class="cp-cta"><h3>' + esc(p.cta) + '</h3><button class="cp-btn" type="button" data-cp-apply="' + key + '">' + esc(p.btn) + ' ' + arrowSvg + '</button></div>' +
      '<button type="button" class="cp-back" data-cp-go="partners">← Back to Partners overview</button>';
  }
  function SalesPartnership() { return Partnership('sales'); }
  function TechnologyPartnership() { return Partnership('technology'); }
  function ContentPartnership() { return Partnership('content'); }

  function Banner(eyebrow, title, text, art) {
    return '<div class="cp-banner"><div class="cp-wrap"><div class="cp-crumb"><a href="#/" data-cp-go="home">Home</a> <span aria-hidden="true">/</span> <span>' + esc(eyebrow) + '</span></div>' +
      '<div class="cp-banner-grid"><div><div class="cp-eyebrow">' + esc(eyebrow) + '</div><h1 id="cp-title-' + eyebrow.toLowerCase().replace(/\W/g, '') + '" tabindex="-1">' + title + '</h1><p class="cp-lede">' + esc(text) + '</p></div>' +
      '<div class="cp-art" aria-hidden="true">' + art + '</div></div></div></div>';
  }
  var ART_P = '<svg viewBox="0 0 400 340"><defs><linearGradient id="cpg1" x1="0" x2="1"><stop offset="0" stop-color="#174dff"/><stop offset=".5" stop-color="#0c9cff"/><stop offset="1" stop-color="#7b2cff"/></linearGradient></defs>' +
    '<circle cx="200" cy="170" r="110" fill="#eaf1fb" stroke="#c3d2ee"/><ellipse cx="200" cy="170" rx="110" ry="40" fill="none" stroke="#b7c8ea"/><ellipse cx="200" cy="170" rx="40" ry="110" fill="none" stroke="#b7c8ea"/>' +
    '<circle cx="200" cy="170" r="30" fill="url(#cpg1)"/><path d="M188 170l8 8 16-16" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<g class="cp-float"><rect x="20" y="60" width="120" height="44" rx="12" fill="#fff" stroke="#d6dfec"/><circle cx="44" cy="82" r="9" fill="#e3edff"/><rect x="62" y="74" width="62" height="8" rx="4" fill="#0f2a5c"/><rect x="62" y="88" width="40" height="6" rx="3" fill="#c3d2ee"/></g>' +
    '<g class="cp-float b"><rect x="262" y="40" width="120" height="44" rx="12" fill="#0f2a5c"/><circle cx="286" cy="62" r="9" fill="#9fc0ff"/><rect x="304" y="54" width="62" height="8" rx="4" fill="#fff"/><rect x="304" y="68" width="40" height="6" rx="3" fill="#7e98d6"/></g>' +
    '<g class="cp-float"><rect x="250" y="250" width="124" height="44" rx="12" fill="#f5f1ff" stroke="#d9cff7"/><circle cx="274" cy="272" r="9" fill="#ece5ff"/><rect x="292" y="264" width="64" height="8" rx="4" fill="#5b2fc2"/><rect x="292" y="278" width="42" height="6" rx="3" fill="#cdbff3"/></g></svg>';
  var ART_C = '<svg viewBox="0 0 400 340"><defs><linearGradient id="cpg2" x1="0" x2="1"><stop offset="0" stop-color="#174dff"/><stop offset=".5" stop-color="#0c9cff"/><stop offset="1" stop-color="#7b2cff"/></linearGradient></defs>' +
    '<rect x="40" y="40" width="320" height="220" rx="20" fill="#fff" stroke="#d6dfec"/><rect x="40" y="40" width="320" height="34" rx="20" fill="#eaf1fb"/><circle cx="62" cy="57" r="5" fill="#c3d2ee"/><circle cx="80" cy="57" r="5" fill="#c3d2ee"/>' +
    '<rect x="62" y="96" width="120" height="14" rx="7" fill="#0f2a5c"/><rect x="62" y="120" width="200" height="8" rx="4" fill="#c3d2ee"/><rect x="62" y="136" width="170" height="8" rx="4" fill="#dce6f5"/>' +
    '<rect x="62" y="166" width="276" height="70" rx="12" fill="#f5f8fd" stroke="#e4eaf3"/><rect x="76" y="212" width="12" height="14" rx="3" fill="#9fc0ff"/><rect x="96" y="196" width="12" height="30" rx="3" fill="#3567cc"/><rect x="116" y="204" width="12" height="22" rx="3" fill="#9fc0ff"/><rect x="136" y="182" width="12" height="44" rx="3" fill="url(#cpg2)"/>' +
    '<g class="cp-float"><rect x="250" y="236" width="130" height="50" rx="14" fill="#0f2a5c"/><rect x="266" y="250" width="70" height="8" rx="4" fill="#fff"/><rect x="266" y="266" width="48" height="6" rx="3" fill="#7e98d6"/></g>' +
    '<g class="cp-float b"><rect x="226" y="84" width="130" height="44" rx="14" fill="#fff" stroke="#d6dfec"/><circle cx="248" cy="106" r="9" fill="url(#cpg2)"/><rect x="266" y="98" width="70" height="8" rx="4" fill="#0f2a5c"/><rect x="266" y="112" width="44" height="6" rx="3" fill="#c3d2ee"/></g></svg>';

  function PartnersOverview() {
    var cards = ['sales', 'technology', 'content'].map(function (k) { return ExpandCard('partners', k, PARTNERS[k]); }).join('');
    var panels = [['sales', SalesPartnership], ['technology', TechnologyPartnership], ['content', ContentPartnership]].map(function (x) { return Panel('partners', x[0], x[1]()); }).join('');
    return '<section class="cp-sec" id="cp-partners" data-cp-view="partners" aria-labelledby="cp-title-partners" hidden>' +
      Banner('Partners', 'Let’s Build the <span class="cp-grad">Future of Learning</span> Together.', 'At CanPlus, we believe better learning experiences come from meaningful collaboration. We work with organisations, technology providers, educational institutions and regional partners to create connected, accessible and flexible learning environments.', ART_P) +
      '<div class="cp-wrap"><div class="cp-cards"><div class="cp-grid cp-g3" role="group" aria-label="Partnership types">' + cards + '</div></div><div class="cp-panels">' + panels + '</div></div>' +
      '<div data-cp-extras>' +
      '<div class="cp-block"><div class="cp-wrap"><div class="cp-head"><div class="cp-eyebrow">Why partner with CanPlus?</div><h2>One Learning Ecosystem. Many Opportunities.</h2></div>' +
      '<div class="cp-grid cp-g4">' + WHY.map(function (w) { return '<div class="cp-surface cp-feat"><h3>' + esc(w[0]) + '</h3><p>' + esc(w[1]) + '</p></div>'; }).join('') + '</div></div></div>' +
      Ecosystem() + Steps() + '</div>' +
      '<div class="cp-block" data-cp-formblock><div class="cp-wrap" style="max-width:900px">' + ReusableForm('partner', { wrap: 1 }) + '</div></div></section>';
  }
  function Ecosystem() {
    return '<div class="cp-block tint" id="cp-ecosystem"><div class="cp-wrap"><div class="cp-head"><div class="cp-eyebrow">Our partner ecosystem</div><h2>A Growing Ecosystem of Technology and Education Partners.</h2></div>' +
      '<div class="cp-eco-h">Ecosystem and compatibility</div><div class="cp-grid cp-g4">' + ECO_BRIEF.map(function (e) {
        return '<div class="cp-tile"><span class="cp-mono">' + esc(e[0]) + '</span><div><b>' + esc(e[1]) + '</b><span><strong>' + esc(e[2]) + '</strong></span><span>' + esc(e[3]) + '</span></div></div>'; }).join('') + '</div>' +
      '<div class="cp-eco-h">Regional partners on canplus.io</div><div class="cp-grid cp-g4">' + ECO_LIVE.map(function (e) {
        return '<div class="cp-tile"><span class="cp-mono g">' + esc(e[0]) + '</span><div><b>' + esc(e[1]) + '</b><span>' + esc(e[2]) + '</span></div></div>'; }).join('') + '</div>' +
      '<p class="cp-note">Names are shown as text only. Partner logos are shown only once verified, and no formal endorsement is implied by the ecosystem and compatibility entries.</p></div></div>';
  }
  function Steps() {
    return '<div class="cp-block"><div class="cp-wrap"><div class="cp-head center"><div class="cp-eyebrow">How to become a partner</div><h2>Four simple steps.</h2></div><ol class="cp-line">' +
      STEPS.map(function (s, i) { return '<li><div class="num">0' + (i + 1) + '</div><h3>' + esc(s[0]) + '</h3><p>' + esc(s[1]) + '</p></li>'; }).join('') + '</ol></div></div>';
  }

  function BookDemo() {
    return '<div class="cp-eyebrow">Book a Demo</div><h2 id="cp-h-contact-demo" tabindex="-1">Experience CanPlus in Action.</h2>' +
      '<p class="cp-lede">Discover how CanPlus brings learning management, AI-powered capabilities, assessments, digital credentials and connected learning experiences together in one platform.</p>' +
      '<h3 class="cp-sub-h">What You Can Explore</h3><div class="cp-steps4">' + DEMO_EXPLORE.map(function (w, i) { return Feature(w[0], w[1], i + 1); }).join('') + '</div>' +
      ReusableForm('demo', { wrap: 1 }) + backBtn();
  }
  function ProductEnquiry() {
    return '<div class="cp-eyebrow">Product &amp; Solutions Enquiry</div><h2 id="cp-h-contact-product" tabindex="-1">Find the Right Learning Solution for Your Organisation.</h2>' +
      '<p class="cp-lede">Every organisation has different learning needs. Tell us what you’re looking to achieve, and we’ll help you explore the relevant CanPlus capabilities.</p>' +
      '<h3 class="cp-sub-h">What Can We Help You With?</h3><div class="cp-grid cp-g3" role="group" aria-label="Solutions">' + SOLUTIONS.map(function (s) {
        return '<button type="button" class="cp-sol" data-cp-solution="' + esc(s[0]) + '" aria-pressed="false"><h4>' + esc(s[0]) + '</h4><p>' + esc(s[1]) + '</p><span>Select this solution ↓</span></button>'; }).join('') + '</div>' +
      '<h3 class="cp-sub-h">Product Capabilities</h3><div class="cp-caps">' + CAPS.map(function (c) {
        return '<a class="cp-cap" href="' + c[2] + '"><b>' + esc(c[0]) + '</b><span>' + esc(c[1]) + '</span><em>Learn more →</em></a>'; }).join('') + '</div>' +
      ReusableForm('product', { wrap: 1 }) + backBtn();
  }
  function TechnicalEnquiry() {
    return '<div class="cp-eyebrow">Technical &amp; Deployment Enquiry</div><h2 id="cp-h-contact-technical" tabindex="-1">Let’s Find the Right Technical Approach.</h2>' +
      '<p class="cp-lede">Whether you’re planning a new deployment, integrating existing systems or evaluating infrastructure requirements, our team can help you explore the technical possibilities.</p>' +
      '<h3 class="cp-sub-h">Areas of Technical Support</h3><div class="cp-steps4">' + TECH.map(function (w, i) { return Feature(w[0], w[1], i + 1); }).join('') + '</div>' +
      ReusableForm('technical', { wrap: 1 }) + backBtn();
  }
  function GeneralEnquiry() {
    return '<div class="cp-eyebrow">General Enquiry</div><h2 id="cp-h-contact-general" tabindex="-1">Have a Question? We’re Here to Help.</h2>' +
      '<p class="cp-lede">Not sure which CanPlus solution is right for you? Want to understand how the platform works, explore a collaboration or simply ask a question? Send us a message.</p>' +
      '<div class="cp-mail"><span class="cp-ico" style="margin:0">' + icon('mail') + '</span><div><small>Official email</small><a href="mailto:info@canplus.io">info@canplus.io</a>' +
      '<p style="font-size:14.5px;color:var(--cp-muted);margin-top:4px">Our team is available to help with product information, business enquiries and general questions.</p></div></div>' +
      ReusableForm('general', { wrap: 1 }).replace('<h3 id', '<h3 hidden id') + backBtn();
  }
  function backBtn() { return '<button type="button" class="cp-back" data-cp-go="contact">← Back to Contact Us overview</button>'; }

  function FAQAccordion() {
    return '<div class="cp-block tint" id="cp-faq"><div class="cp-wrap"><div class="cp-head center"><h2>Frequently Asked Questions.</h2></div><div class="cp-faq">' +
      FAQ.map(function (q, i) {
        return '<div class="cp-faq-i"><h3 style="margin:0;font-size:inherit"><button type="button" class="cp-faq-q" aria-expanded="false" aria-controls="cp-fa' + i + '" id="cp-fq' + i + '"><span>' + esc(q[0]) + '</span><span class="cp-chev" aria-hidden="true"></span></button></h3>' +
          '<div class="cp-faq-a" id="cp-fa' + i + '" role="region" aria-labelledby="cp-fq' + i + '"><div><p>' + esc(q[1]) + '</p></div></div></div>'; }).join('') +
      '</div><div class="cp-final"><h2>Still Have Questions?</h2><p>Send us a message and our team will take it from there.</p><button type="button" class="cp-btn" data-cp-go="contact/general">Contact Our Team ' + arrowSvg + '</button></div>' +
      '<p class="cp-tagline"><b>One Connected Learning Ecosystem.</b> Multiple Ways to Collaborate. One Simple Way to Connect.</p></div></div>';
  }

  function ContactOverview() {
    var cards = ['demo', 'product', 'technical', 'general'].map(function (k) { return ExpandCard('contact', k, CONTACTS[k]); }).join('');
    var panels = [['demo', BookDemo], ['product', ProductEnquiry], ['technical', TechnicalEnquiry], ['general', GeneralEnquiry]].map(function (x) { return Panel('contact', x[0], x[1]()); }).join('');
    return '<section class="cp-sec" id="cp-contact" data-cp-view="contact" aria-labelledby="cp-title-contactus" hidden>' +
      Banner('Contact Us', 'Let’s Start a <span class="cp-grad">Conversation.</span>', 'Whether you’re exploring CanPlus for your institution, looking for a flexible learning platform, planning an enterprise deployment or simply have a question, our team is here to help.', ART_C) +
      '<div class="cp-wrap"><div class="cp-cards"><div class="cp-grid cp-g2" role="group" aria-label="Ways to get in touch">' + cards + '</div></div><div class="cp-panels">' + panels + '</div></div>' +
      FAQAccordion() + '</section>';
  }

  /* ---------------------------------------------------------- Sidebar (nav) */
  function SidebarNavigation() {
    var logo = (document.querySelector('.brand img') || {}).src || '';
    var h = '<div class="cp-side-head">' + (logo ? '<img src="' + esc(logo) + '" alt="CanPlus" style="width:128px;height:auto">' : '<b>CanPlus</b>') +
      '<button class="cp-x" type="button" data-cp-close aria-label="Close navigation">✕</button></div><div class="cp-side-body"><nav aria-label="Site navigation">';
    ROUTES_NAV.forEach(function (n) {
      if (!n.items) { h += '<a class="cp-nav-row" href="' + n.href + '" data-cp-home>' + esc(n.label) + '</a>'; return; }
      h += ExpandableMenu(n);
    });
    return h + '</nav></div><div class="cp-side-foot"><a class="cp-btn" href="/demo">Book a demo ' + arrowSvg + '</a></div>';
  }
  function ExpandableMenu(n) {
    var id = 'cp-acc-' + n.id;
    var items = n.items.map(function (it) {
      if (n.route) return '<a class="cp-sub" href="#/' + it[1] + '" data-cp-route="' + it[1] + '">' + esc(it[0]) + '</a>';
      return '<a class="cp-sub" href="' + it[1] + '">' + esc(it[0]) + '</a>';
    }).join('');
    return '<div class="cp-acc' + (n.feature ? ' hl' : '') + '" data-cp-acc="' + n.id + '"><button type="button" class="cp-nav-row" aria-expanded="false" aria-controls="' + id + '"' + (n.route ? ' data-cp-parent="' + n.route + '"' : '') + '><span>' + esc(n.label) + '</span><span class="cp-chev" aria-hidden="true"></span></button>' +
      '<div class="cp-acc-panel" id="' + id + '"><div><div class="cp-acc-list">' + items + '</div></div></div></div>';
  }

  /* ----------------------------------------------------------- app / router */
  var side, overlay, root, menuBtn, lastFocus, hiddenEls = [];
  var formTokenP = null;
  var state = { view: null, item: null };

  function openSide() {
    lastFocus = document.activeElement; overlay.classList.add('show'); side.classList.add('open');
    side.setAttribute('aria-hidden', 'false'); if (menuBtn) menuBtn.setAttribute('aria-expanded', 'true');
    document.documentElement.style.overflow = 'hidden';
    setTimeout(function () { var a = $('.cp-nav-row[aria-expanded=true]', side) || $('.cp-nav-row', side); (a || side).focus({ preventScroll: true }); }, 60);
  }
  function closeSide(restore) {
    overlay.classList.remove('show'); side.classList.remove('open'); side.setAttribute('aria-hidden', 'true');
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false'); document.documentElement.style.overflow = '';
    if (restore !== false && lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) { } }
  }
  function setAcc(id, open) {
    $$('.cp-acc', side).forEach(function (a) {
      var o = a.getAttribute('data-cp-acc') === id ? open : (open ? false : a.classList.contains('open'));
      a.classList.toggle('open', o); $('.cp-nav-row', a).setAttribute('aria-expanded', o ? 'true' : 'false');
    });
  }
  function hideSite() {
    var keep = /^(HEADER|FOOTER|SCRIPT|STYLE|LINK|NOSCRIPT)$/;
    Array.prototype.forEach.call(root.parentNode.children, function (el) {
      if (el === root || el === side || el === overlay || keep.test(el.tagName) || el.classList.contains('full-mobile') || el.classList.contains('modal-bg')) return;
      if (!el.hasAttribute('data-cp-hidden')) { el.setAttribute('data-cp-hidden', ''); hiddenEls.push(el); }
    });
  }
  function showSite() { hiddenEls.forEach(function (e) { e.removeAttribute('data-cp-hidden'); }); hiddenEls = []; }

  function parse(hash) {
    var m = String(hash || '').replace(/^#\/?/, '').split('/');
    var v = m[0], it = m[1] || '';
    if (v === 'partners' && (!it || PARTNERS[it])) return { view: v, item: it };
    if (v === 'contact' && (!it || CONTACTS[it])) return { view: v, item: it };
    return { view: null, item: '' };
  }
  /* URL updates are best effort: sandboxed/embedded viewers forbid history changes, the view still renders. */
  function setUrl(u) { try { history.pushState(null, '', u); } catch (e) { try { location.hash = u.charAt(0) === '#' ? u : ''; } catch (e2) { } } }
  function go(path, opts) {
    path = String(path || '').replace(/^#?\/?/, '');
    if (!path || path === 'home') { if (location.hash) setUrl(location.pathname + location.search); render({ view: null, item: '' }, opts); return; }
    var next = '#/' + path;
    if (location.hash !== next) setUrl(next);
    render(parse(next), opts);
  }
  function render(r, opts) {
    opts = opts || {};
    var prevView = state.view;
    state = { view: r.view, item: r.item };
    if (!r.view) {
      root.hidden = true; showSite(); setNavActive(null);
      if (prevView) window.scrollTo(0, 0);
      return;
    }
    hideSite(); root.hidden = false;
    $$('[data-cp-view]', root).forEach(function (s) { s.hidden = s.getAttribute('data-cp-view') !== r.view; });
    var sec = $('#cp-' + r.view, root), key = r.item ? r.view + '/' + r.item : '';
    $$('[data-cp-panel]', sec).forEach(function (p) {
      var on = p.getAttribute('data-cp-panel') === key; p.classList.toggle('open', on);
      if (on) p.removeAttribute('aria-hidden'); else p.setAttribute('aria-hidden', 'true');
    });
    $$('[data-cp-card]', sec).forEach(function (c) { c.setAttribute('aria-expanded', c.getAttribute('data-cp-card') === key ? 'true' : 'false'); });
    var ex = $('[data-cp-extras]', sec); if (ex) ex.hidden = !!r.item;
    setNavActive(r); setAcc(r.view, true);
    var wasSame = prevView === r.view;
    if (opts.scrollTo) { setTimeout(function () { var t = $(opts.scrollTo, sec); if (t) { t.scrollIntoView({ behavior: 'smooth', block: 'start' }); var f = $('input,select,textarea', t); if (f) setTimeout(function () { f.focus({ preventScroll: true }); }, 450); } }, 60); }
    else {
      setTimeout(function () {
        var target = r.item ? $('[data-cp-panel="' + key + '"]', sec) : $('.cp-banner', sec);
        var y = (target ? target.getBoundingClientRect().top + window.pageYOffset : 0) - (r.item ? 90 : 0);
        var hd = $('.site-header'); if (hd && r.item) y -= hd.offsetHeight - 40;
        window.scrollTo({ top: Math.max(0, y), behavior: wasSame ? 'smooth' : 'auto' });
        var h = r.item ? $('[data-cp-panel="' + key + '"] h2', sec) : $('h1', sec); if (h && opts.focus !== false) h.focus({ preventScroll: true });
      }, wasSame ? 60 : 0);
    }
    var t = r.item ? (r.view === 'partners' ? PARTNERS[r.item].name : CONTACTS[r.item].name) : (r.view === 'partners' ? 'Partners' : 'Contact Us');
    document.title = t + ' | CanPlus';
  }
  function setNavActive(r) {
    $$('.cp-sub', side).forEach(function (a) { var on = !!r && a.getAttribute('data-cp-route') === r.view + '/' + r.item; a.classList.toggle('active', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    $$('[data-cp-parent]', side).forEach(function (b) { var on = !!r && b.getAttribute('data-cp-parent') === r.view && !r.item; if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  }

  /* --------------------------------------------------------- form behaviour */
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, URLRX = /^(https?:\/\/)?([\w-]+\.)+[\w-]{2,}(\/\S*)?$/i;
  function fieldErr(el, msg) {
    var wrap = el.closest('.cp-field'), p = $('.cp-err', wrap); if (p) p.textContent = msg || '';
    if (el.tagName) { if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid'); }
    return !msg;
  }
  function validateField(el) {
    var v = (el.value || '').trim(), l = ($('label', el.closest('.cp-field')) || {}).textContent || 'This field';
    l = l.replace('(optional)', '').trim();
    if (el.required && !v) return fieldErr(el, (el.tagName === 'SELECT' ? 'Please choose an option for ' : 'Please enter ') + l.toLowerCase() + '.');
    if (v && el.type === 'email' && !EMAIL.test(v)) return fieldErr(el, 'Please enter a valid email address, for example name@organisation.com.');
    if (v && el.type === 'url' && !URLRX.test(v)) return fieldErr(el, 'Please enter a valid website address, for example https://example.com.');
    var min = parseInt(el.getAttribute('data-min') || '0', 10);
    if (v && min && v.length < min) return fieldErr(el, 'Please add a little more detail (at least ' + min + ' characters).');
    return fieldErr(el, '');
  }
  function validateForm(form) {
    var bad = [];
    $$('input[name],select,textarea', form).forEach(function (el) {
      if (el.closest('.cp-hp') || el.type === 'hidden' || el.type === 'checkbox') return;
      if (!validateField(el)) bad.push(el);
    });
    $$('[data-checks]', form).forEach(function (fs) {
      var any = $$('input:checked', fs).length > 0, ok = !(fs.getAttribute('data-req') && !any);
      $('.cp-err', fs).textContent = ok ? '' : 'Please select at least one area.';
      if (!ok) bad.push($('input', fs));
    });
    return bad;
  }
  function getToken() {
    var m = document.querySelector('input[name="_t"]'); if (m && m.value) return Promise.resolve(m.value);
    if (!formTokenP) formTokenP = fetch('/consultation', { credentials: 'same-origin' }).then(function (r) { return r.text(); })
      .then(function (t) { var x = /name="_t"\s+value="([^"]+)"/.exec(t); return x ? x[1] : ''; }).catch(function () { return ''; });
    return formTokenP;
  }
  function submitForm(form) {
    var status = $('.cp-status', form), btn = $('button[type=submit]', form), wrap = form.closest('.cp-formwrap');
    status.classList.remove('show'); status.textContent = '';
    var bad = validateForm(form);
    if (bad.length) { status.textContent = 'Please correct the ' + bad.length + ' highlighted field' + (bad.length > 1 ? 's' : '') + ' and try again.'; status.classList.add('show'); bad[0].focus(); return; }
    $('input[name=source_page]', form).value = location.pathname + location.hash;
    var label = btn.innerHTML; btn.disabled = true; btn.textContent = 'Sending…';
    getToken().then(function (tok) {
      var fd = new FormData(form); if (tok) fd.set('_t', tok);
      var q = new URLSearchParams(location.search); ['utm_source', 'utm_medium', 'utm_campaign'].forEach(function (k) { if (q.get(k)) fd.set(k, q.get(k)); });
      return fetch(form.action, { method: 'POST', body: fd, headers: { Accept: 'application/json' }, credentials: 'same-origin' })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { return r.ok && d && d.ok; }); });
    }).then(function (ok) {
      if (!ok) throw new Error('rejected');
      form.hidden = true; var s = $('.cp-success', wrap); s.classList.add('show'); s.focus();
      var h = $('h3', wrap); if (h && !h.hidden) h.style.display = 'none'; var n = $('.cp-formnote', wrap); if (n && n.parentNode === wrap) n.style.display = 'none';
    }).catch(function () {
      status.innerHTML = 'Sorry, we could not send your enquiry just now. Nothing has been submitted. Please try again, or email <a href="mailto:info@canplus.io">info@canplus.io</a>.';
      status.classList.add('show'); status.focus();
    }).then(function () { btn.disabled = false; btn.innerHTML = label; });
  }
  function resetForm(wrap) {
    var form = $('form', wrap); form.reset(); form.hidden = false; $$('[aria-invalid]', form).forEach(function (e) { e.removeAttribute('aria-invalid'); });
    $$('.cp-err', form).forEach(function (e) { e.textContent = ''; }); $('.cp-status', form).classList.remove('show');
    $('.cp-success', wrap).classList.remove('show'); var h = $('h3', wrap); if (h && !h.hasAttribute('hidden')) h.style.display = ''; var n = $('.cp-formnote', wrap); if (n && n.parentNode === wrap) n.style.display = '';
  }

  /* ----------------------------------------------------------------- wiring */
  function toFormPartner(key) {
    var sel = $('#cp-form-partner select[name=partnership_category]');
    if (sel) { sel.value = PARTNER_FORM_TYPES[key]; fieldErr(sel, ''); }
    var w = $('#cp-form-partner'); if (w && $('.cp-success.show', w)) resetForm(w);
    // show the form block with the extras collapsed so the CTA lands directly on the form
    go('partners', { scrollTo: '[data-cp-formblock]', focus: false });
  }
  function wire() {
    document.addEventListener('click', function (e) {
      var t = e.target;
      var mb = t.closest && t.closest('[data-full-menu]');
      if (mb) { e.preventDefault(); e.stopImmediatePropagation(); side.classList.contains('open') ? closeSide() : openSide(); return; }
      if (t.closest('[data-cp-close]')) { closeSide(); return; }
      var par = t.closest('[data-cp-parent]');
      if (par) { var acc = par.closest('.cp-acc'), id = acc.getAttribute('data-cp-acc'); go(par.getAttribute('data-cp-parent'), { focus: false }); setAcc(id, true); if (innerWidth < 900) { /* keep open so nested items are visible */ } return; }
      var plain = t.closest('.cp-nav-row[aria-expanded]');
      if (plain && side.contains(plain)) { var a = plain.closest('.cp-acc'); setAcc(a.getAttribute('data-cp-acc'), !a.classList.contains('open')); return; }
      var sub = t.closest('[data-cp-route]');
      if (sub) { e.preventDefault(); go(sub.getAttribute('data-cp-route')); if (innerWidth < 900) closeSide(false); return; }
      var home = t.closest('[data-cp-home]');
      if (home) { e.preventDefault(); go('home'); closeSide(); return; }
      var card = t.closest('[data-cp-card]');
      if (card) { var k = card.getAttribute('data-cp-card'); go(state.item && (state.view + '/' + state.item) === k ? state.view : k); return; }
      var g = t.closest('[data-cp-go]');
      if (g) { e.preventDefault(); go(g.getAttribute('data-cp-go')); return; }
      var ap = t.closest('[data-cp-apply]');
      if (ap) { toFormPartner(ap.getAttribute('data-cp-apply')); return; }
      var sol = t.closest('[data-cp-solution]');
      if (sol) {
        $$('[data-cp-solution]').forEach(function (s) { s.classList.remove('sel'); s.setAttribute('aria-pressed', 'false'); });
        sol.classList.add('sel'); sol.setAttribute('aria-pressed', 'true');
        var sel = $('#cp-form-product select[name=solution_of_interest]'); if (sel) { sel.value = sol.getAttribute('data-cp-solution'); fieldErr(sel, ''); }
        var f = $('#cp-form-product'); f.scrollIntoView({ behavior: 'smooth', block: 'start' }); return;
      }
      var fq = t.closest('.cp-faq-q');
      if (fq) { var it = fq.closest('.cp-faq-i'), o = !it.classList.contains('open'); it.classList.toggle('open', o); fq.setAttribute('aria-expanded', o ? 'true' : 'false'); return; }
      var again = t.closest('[data-cp-again]'); if (again) { resetForm(again.closest('.cp-formwrap')); return; }
      var a2 = t.closest && t.closest('a[href]');
      if (a2 && !a2.closest('.cp-side') && !a2.target && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
        var u; try { u = new URL(a2.href, location.href); } catch (x) { return; }
        if (u.origin === location.origin) {
          var p = u.pathname.replace(/\/+$/, '');
          if (p === '/partners') { e.preventDefault(); e.stopImmediatePropagation(); go('partners'); closeSide(false); }
          else if (p === '/contact' || p === '/contact-us') { e.preventDefault(); e.stopImmediatePropagation(); go('contact'); closeSide(false); }
        }
      }
    }, true);
    document.addEventListener('submit', function (e) { var f = e.target.closest && e.target.closest('[data-cp-form]'); if (f) { e.preventDefault(); submitForm(f); } });
    document.addEventListener('focusout', function (e) { var el = e.target; if (el.closest && el.closest('[data-cp-form]') && /^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) && el.type !== 'checkbox' && !el.closest('.cp-hp') && el.value) validateField(el); });
    document.addEventListener('keydown', function (e) {
      if (!side.classList.contains('open')) return;
      if (e.key === 'Escape') { e.preventDefault(); closeSide(); return; }
      if (e.key === 'Tab') {
        var f = $$('a[href],button:not([disabled])', side).filter(function (x) { return x.offsetParent !== null && getComputedStyle(x).visibility !== 'hidden'; });
        if (!f.length) return; var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === side)) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    overlay.addEventListener('click', function () { closeSide(); });
    window.addEventListener('popstate', function () { render(parse(location.hash)); });
    window.addEventListener('hashchange', function () { var r = parse(location.hash); if (r.view !== state.view || r.item !== state.item) render(r); });
  }

  function mount() {
    root = document.createElement('main'); root.id = 'cp-view'; root.className = 'cp-root'; root.hidden = true; root.setAttribute('aria-label', 'Partners and Contact Us');
    root.innerHTML = PartnersOverview() + ContactOverview();
    var outlet = document.getElementById('routeOutlet') || document.querySelector('main');
    var hdr = document.querySelector('header.site-header, header');
    if (outlet && outlet.parentNode) outlet.parentNode.insertBefore(root, outlet.nextSibling);
    else if (hdr) hdr.insertAdjacentElement('afterend', root); else document.body.appendChild(root);
    overlay = document.createElement('div'); overlay.className = 'cp-overlay'; document.body.appendChild(overlay);
    side = document.createElement('aside'); side.className = 'cp-side'; side.id = 'cp-sidebar'; side.setAttribute('aria-label', 'Site navigation'); side.setAttribute('aria-hidden', 'true'); side.tabIndex = -1;
    side.innerHTML = SidebarNavigation(); document.body.appendChild(side);
    menuBtn = $('[data-full-menu]');
    if (menuBtn) { menuBtn.setAttribute('aria-controls', 'cp-sidebar'); menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.setAttribute('aria-label', 'Open navigation'); }
    wire();
    var r = parse(location.hash); if (r.view) render(r, { focus: false });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
  window.CanPlusSidebar = { open: function () { openSide(); }, close: function () { closeSide(); }, go: go };
})();

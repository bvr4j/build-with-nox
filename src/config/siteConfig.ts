export type Language = 'en' | 'hi';

export const SITE_CONFIG = {
  brand: {
    short: 'NOX',
    full: 'BUILD WITH NOX',
    byline: 'BY BVR4J',
    tagline: 'Creative WebGL & Storefront Engineering',
    copyright: '© 2026 BUILD WITH NOX — BVR4J',
  },
  founder: {
    name: 'BVR4J',
    handle: 'BVR4J',
  },
  links: {
    email: 'buildwithnox@gmail.com',
    mailto: 'mailto:buildwithnox@gmail.com',
    linkedin: 'https://www.linkedin.com/in/tanish-panwar-706734381',
    github: 'https://github.com/bvr4j',
    telegram: 'https://t.me/bvr4j',
    instagram: 'https://instagram.com/buildwithnox',
  },
} as const;

export interface ExpertiseColumn {
  category: string;
  accent: 'gold' | 'cyan';
  items: string[];
}

export interface SiteCopy {
  nav: {
    byPrefix: string;
    bySuffix: string;
    letsTalk: string;
    menu: string;
    close: string;
    openMenuAria: string;
    closeMenuAria: string;
    languageGroupAria: string;
    panelTitle: string;
    startBuild: string;
    items: { label: string; href: string; index: string }[];
  };
  hero: {
    headlineTop: string;
    headlineBottom: string;
    subcopyParts: {
      beforeExperience: string;
      experience: string;
      between: string;
      design: string;
      and: string;
      technology: string;
      helping: string;
      future: string;
      ending: string;
    };
  };
  statement: {
    line1: string;
    line2Prefix: string;
    line2Accent: string;
    line2Suffix: string;
    line3Prefix: string;
    line3Accent: string;
  };
  agency: {
    eyebrow: string;
    bodyBeforeCreativity: string;
    creativity: string;
    bodyBeforeKey: string;
    key: string;
    bodyAfterKey: string;
    pillars: {
      title: string;
      description: string;
      accent: 'cyan' | 'gold';
    }[];
  };
  solutions: {
    eyebrow: string;
    bodyBeforeInnovative: string;
    innovative: string;
    bodyBeforeStorefronts: string;
    storefronts: string;
    bodyAfterStorefronts: string;
    highlights: string[];
  };
  expertise: {
    marqueePhrase: string;
    heading: string;
    disciplineLine: string;
    columns: ExpertiseColumn[];
  };
  founder: {
    eyebrow: string;
    statementPrefix: string;
    statementSuffix: string;
    developerLabel: string;
    role: string;
    location: string;
    turnaround: string;
    ctaBelow: string;
  };
  contact: {
    headingPrimary: string;
    headingAccent: string;
    subtitle: string;
    copy: string;
    copied: string;
    copyAria: string;
    channels: {
      linkedin: string;
      github: string;
      telegram: string;
      instagram: string;
    };
  };
  briefModal: {
    eyebrowPrefix: string;
    title: string;
    closeAria: string;
    readyTitlePrefix: string;
    readyDesc: string;
    sendEmail: string;
    copyBrief: string;
    copied: string;
    editBrief: string;
    nameLabel: string;
    namePlaceholder: string;
    contactLabel: string;
    contactPlaceholder: string;
    buildingLabel: string;
    notesLabel: string;
    notesPlaceholder: string;
    turnaroundNote: string;
    submitButton: string;
    errorName: string;
    errorContact: string;
    projectTypes: string[];
  };
}

export const TRANSLATIONS: Record<Language, SiteCopy> = {
  en: {
    nav: {
      byPrefix: 'by ',
      bySuffix: '',
      letsTalk: "Let's talk",
      menu: 'Menu',
      close: 'Close',
      openMenuAria: 'Open navigation menu',
      closeMenuAria: 'Close navigation menu',
      languageGroupAria: 'Language switcher',
      panelTitle: 'Navigation',
      startBuild: 'Start a Build',
      items: [
        { label: 'Home', href: '#hero', index: '01' },
        { label: 'Agency', href: '#agency', index: '02' },
        { label: 'Solutions', href: '#solutions', index: '03' },
        { label: 'Expertise', href: '#expertise', index: '04' },
        { label: 'Founder', href: '#founder', index: '05' },
        { label: 'Contact', href: '#contact', index: '06' },
      ],
    },
    hero: {
      headlineTop: 'Boost',
      headlineBottom: 'your brand',
      subcopyParts: {
        beforeExperience: 'We create ',
        experience: 'digital experience',
        between: ' at the intersection between ',
        design: 'design',
        and: ' and ',
        technology: 'technology',
        helping: ', helping our clients to ',
        future: 'imagine the future',
        ending: ', today.',
      },
    },
    statement: {
      line1: 'Applying a cross-disciplinary expertise',
      line2Prefix: 'in crafting and executing ',
      line2Accent: 'tech-based solutions',
      line2Suffix: '',
      line3Prefix: 'to convert visitors into ',
      line3Accent: 'customers.',
    },
    agency: {
      eyebrow: 'Agency',
      bodyBeforeCreativity: 'We believe that the power of ',
      creativity: 'creativity, design and emotion',
      bodyBeforeKey: ' is the ',
      key: 'Key',
      bodyAfterKey:
        " to aligning brands—especially Instagram-first clothing labels, creators, and businesses—with their audience's unique profiles.",
      pillars: [
        {
          title: '01. Identity First',
          description:
            'Every storefront is art-directed to match the exact pulse of your drop, catalog, and community.',
          accent: 'cyan',
        },
        {
          title: '02. Zero Bloat',
          description:
            'No slow templates or agency layers—bespoke motion and sharp conversion journeys shipped fast.',
          accent: 'gold',
        },
      ],
    },
    solutions: {
      eyebrow: 'Solutions',
      bodyBeforeInnovative: 'We empower brands with ',
      innovative: 'innovative digital solutions',
      bodyBeforeStorefronts: ', crafting ',
      storefronts: 'user-centric storefronts',
      bodyAfterStorefronts:
        ' that elevate brand presence and drive real orders—from instant DM & social order flows to full direct buy-on-site checkout.',
      highlights: [
        'Instant DM & Social Flows',
        'Full Direct Checkout & Cart',
        'Interactive 3D Product Showcases',
      ],
    },
    expertise: {
      marqueePhrase: 'Area of expertise',
      heading: 'End-to-End Capabilities',
      disciplineLine: 'Strategy · Creative · Tech · Production',
      columns: [
        {
          category: 'Strategy',
          accent: 'gold',
          items: [
            'Brand Positioning',
            'Conversion Funnels',
            'Storefront Architecture',
            'Rapid MVP Scoping',
          ],
        },
        {
          category: 'Creative',
          accent: 'gold',
          items: [
            'Web Design',
            'UX/UI Design',
            'Motion & 3D Aesthetics',
            'Editorial Direction',
            'Brand Lookbooks',
          ],
        },
        {
          category: 'Tech',
          accent: 'cyan',
          items: [
            'WebGL / Three.js',
            'Full-Stack Web Dev',
            'Direct Checkout & Cart',
            'Instagram & DM Order Flows',
            'AI & Automation',
          ],
        },
        {
          category: 'Production',
          accent: 'cyan',
          items: [
            'Fast 48–72h Builds',
            'Custom Domain & Hosting',
            'Performance & SEO',
            'Full Code Ownership',
          ],
        },
      ],
    },
    founder: {
      eyebrow: 'Founder & Developer',
      statementPrefix: 'Built directly by ',
      statementSuffix:
        '—focused on fast execution, clean engineering, and high-converting digital storefronts without slow agency overhead.',
      developerLabel: 'Developer',
      role: 'Founder & Full-Stack / WebGL Developer — BUILD WITH NOX',
      location: 'India · Working Worldwide',
      turnaround: '48–72h Rapid Delivery',
      ctaBelow: 'Contact & links below',
    },
    contact: {
      headingPrimary: 'CONTACT',
      headingAccent: 'US',
      subtitle: 'Start a build, request a storefront, or reach out directly.',
      copy: 'Copy',
      copied: 'Copied',
      copyAria: 'Copy email address',
      channels: {
        linkedin: 'LinkedIn',
        github: 'GitHub',
        telegram: 'Telegram',
        instagram: 'Instagram',
      },
    },
    briefModal: {
      eyebrowPrefix: 'Direct to ',
      title: 'Start a Build',
      closeAria: 'Close brief modal',
      readyTitlePrefix: 'Brief ready to send directly to ',
      readyDesc:
        'Open directly in your email client or copy the message below.',
      sendEmail: 'Send via Email',
      copyBrief: 'Copy Brief',
      copied: 'Copied',
      editBrief: 'Edit brief',
      nameLabel: 'Your Name or Brand',
      namePlaceholder: 'e.g. Kairo Streetwear',
      contactLabel: 'Email, Telegram, or IG',
      contactPlaceholder: 'you@brand.com or @handle',
      buildingLabel: 'What are we building?',
      notesLabel: 'Project Goals & Timeline',
      notesPlaceholder:
        'Share your target launch date, catalog size, or design references...',
      turnaroundNote: 'Typical build turnaround: 48–72 hours.',
      submitButton: 'Prepare Direct Brief',
      errorName: 'Please enter your name or brand name.',
      errorContact: 'Please enter an email, Telegram, or Instagram handle.',
      projectTypes: [
        'Storefront & Direct Checkout',
        'Instagram & DM Order Flow',
        '3D / WebGL Agency Experience',
        'Creator / Brand Portfolio',
      ],
    },
  },
  hi: {
    nav: {
      byPrefix: '',
      bySuffix: ' द्वारा',
      letsTalk: 'बात करें',
      menu: 'मेनू',
      close: 'बंद करें',
      openMenuAria: 'नेविगेशन मेनू खोलें',
      closeMenuAria: 'नेविगेशन मेनू बंद करें',
      languageGroupAria: 'भाषा चुनें',
      panelTitle: 'नेविगेशन',
      startBuild: 'प्रोजेक्ट शुरू करें',
      items: [
        { label: 'होम', href: '#hero', index: '01' },
        { label: 'एजेंसी', href: '#agency', index: '02' },
        { label: 'समाधान', href: '#solutions', index: '03' },
        { label: 'विशेषज्ञता', href: '#expertise', index: '04' },
        { label: 'संस्थापक', href: '#founder', index: '05' },
        { label: 'संपर्क', href: '#contact', index: '06' },
      ],
    },
    hero: {
      headlineTop: 'अपने ब्रांड को',
      headlineBottom: 'नई ऊँचाई दें',
      subcopyParts: {
        beforeExperience: 'हम ',
        experience: 'डिजिटल अनुभव',
        between: ' गढ़ते हैं ',
        design: 'डिज़ाइन',
        and: ' और ',
        technology: 'टेक्नोलॉजी',
        helping: ' के संगम पर, ताकि हमारे क्लाइंट्स आज ही ',
        future: 'भविष्य की कल्पना',
        ending: ' साकार कर सकें।',
      },
    },
    statement: {
      line1: 'बहु-विषयक विशेषज्ञता के साथ',
      line2Prefix: 'आधुनिक ',
      line2Accent: 'टेक-आधारित समाधान',
      line2Suffix: ' गढ़ते हुए',
      line3Prefix: 'विज़िटर्स को ',
      line3Accent: 'ग्राहकों में बदलना।',
    },
    agency: {
      eyebrow: 'एजेंसी',
      bodyBeforeCreativity: 'हमारा मानना है कि ',
      creativity: 'रचनात्मकता, डिज़ाइन और भावना',
      bodyBeforeKey: ' की शक्ति ही वह ',
      key: 'कुंजी',
      bodyAfterKey:
        ' है, जो ब्रांड्स—विशेषकर इंस्टाग्राम-फर्स्ट क्लोदिंग लेबल्स, क्रिएटर्स और व्यवसायों—को उनके दर्शकों की अनूठी पहचान से जोड़ती है।',
      pillars: [
        {
          title: '01. पहचान सबसे पहले',
          description:
            'हर स्टोरफ्रंट को आपके ड्रॉप, कैटलॉग और कम्युनिटी की सटीक नब्ज़ के अनुरूप कलात्मक रूप से तैयार किया जाता है।',
          accent: 'cyan',
        },
        {
          title: '02. शून्य अनावश्यक बोझ',
          description:
            'न धीमे टेम्पलेट, न एजेंसी की लंबी परतें—कस्टम मोशन और तेज़ कन्वर्ज़न अनुभव सीधे समय पर डिलीवर।',
          accent: 'gold',
        },
      ],
    },
    solutions: {
      eyebrow: 'समाधान',
      bodyBeforeInnovative: 'हम ब्रांड्स को ',
      innovative: 'नवोन्मेषी डिजिटल समाधान',
      bodyBeforeStorefronts: ' प्रदान करते हैं और ऐसे ',
      storefronts: 'यूज़र-केंद्रित स्टोरफ्रंट',
      bodyAfterStorefronts:
        ' बनाते हैं जो ब्रांड की उपस्थिति बढ़ाएं और वास्तविक ऑर्डर लाएं—तुरंत डीएम व सोशल ऑर्डर फ्लो से लेकर सीधे वेबसाइट चेकआउट तक।',
      highlights: [
        'तुरंत डीएम और सोशल ऑर्डर फ्लो',
        'पूर्ण डायरेक्ट चेकआउट और कार्ट',
        'इंटरैक्टिव 3D प्रोडक्ट शोकेस',
      ],
    },
    expertise: {
      marqueePhrase: 'हमारी विशेषज्ञता',
      heading: 'संपूर्ण क्षमताएँ',
      disciplineLine: 'रणनीति · क्रिएटिव · तकनीक · प्रोडक्शन',
      columns: [
        {
          category: 'रणनीति',
          accent: 'gold',
          items: [
            'ब्रांड पोज़िशनिंग',
            'कन्वर्ज़न फ़नल',
            'स्टोरफ्रंट आर्किटेक्चर',
            'तेज़ MVP योजना',
          ],
        },
        {
          category: 'क्रिएटिव',
          accent: 'gold',
          items: [
            'वेब डिज़ाइन',
            'UX/UI डिज़ाइन',
            'मोशन और 3D सौंदर्यशास्त्र',
            'एडिटोरियल डायरेक्शन',
            'ब्रांड लुकबुक्स',
          ],
        },
        {
          category: 'तकनीक',
          accent: 'cyan',
          items: [
            'WebGL / Three.js 3D अनुभव',
            'फुल-स्टैक वेब डेवलपमेंट',
            'डायरेक्ट चेकआउट और कार्ट',
            'इंस्टाग्राम और डीएम ऑर्डर फ्लो',
            'AI और ऑटोमेशन',
          ],
        },
        {
          category: 'प्रोडक्शन',
          accent: 'cyan',
          items: [
            '48–72 घंटे में तेज़ निर्माण',
            'कस्टम डोमेन और होस्टिंग',
            'परफ़ॉर्मेंस और SEO',
            'पूर्ण कोड स्वामित्व',
          ],
        },
      ],
    },
    founder: {
      eyebrow: 'संस्थापक और डेवलपर',
      statementPrefix: 'सीधे ',
      statementSuffix:
        ' द्वारा निर्मित—तेज़ निष्पादन, स्वच्छ इंजीनियरिंग और उच्च-कन्वर्ज़न डिजिटल स्टोरफ्रंट पर केंद्रित, बिना धीमे एजेंसी बोझ के।',
      developerLabel: 'डेवलपर',
      role: 'संस्थापक और फुल-स्टैक / WebGL डेवलपर — BUILD WITH NOX',
      location: 'भारत · विश्वभर में कार्यरत',
      turnaround: '48–72 घंटे में तेज़ डिलीवरी',
      ctaBelow: 'नीचे संपर्क और लिंक देखें',
    },
    contact: {
      headingPrimary: 'संपर्क',
      headingAccent: 'करें',
      subtitle: 'नया प्रोजेक्ट शुरू करें, स्टोरफ्रंट बनवाएं, या सीधे संपर्क करें।',
      copy: 'कॉपी करें',
      copied: 'कॉपी हो गया',
      copyAria: 'ईमेल पता कॉपी करें',
      channels: {
        linkedin: 'लिंक्डइन',
        github: 'गिटहब',
        telegram: 'टेलीग्राम',
        instagram: 'इंस्टाग्राम',
      },
    },
    briefModal: {
      eyebrowPrefix: 'सीधे संपर्क — ',
      title: 'प्रोजेक्ट शुरू करें',
      closeAria: 'विंडो बंद करें',
      readyTitlePrefix: 'आपका ब्रीफ़ सीधे भेजने के लिए तैयार है — ',
      readyDesc:
        'सीधे अपने ईमेल ऐप में खोलें या नीचे दिया संदेश कॉपी करें।',
      sendEmail: 'ईमेल से भेजें',
      copyBrief: 'ब्रीफ़ कॉपी करें',
      copied: 'कॉपी हो गया',
      editBrief: 'बदलाव करें',
      nameLabel: 'आपका नाम या ब्रांड',
      namePlaceholder: 'जैसे: Kairo Streetwear',
      contactLabel: 'ईमेल, टेलीग्राम या इंस्टाग्राम',
      contactPlaceholder: 'you@brand.com या @handle',
      buildingLabel: 'हम क्या बनाने जा रहे हैं?',
      notesLabel: 'प्रोजेक्ट लक्ष्य और समय-सीमा',
      notesPlaceholder:
        'अपनी लॉन्च तिथि, कैटलॉग आकार या डिज़ाइन संदर्भ साझा करें...',
      turnaroundNote: 'सामान्य निर्माण समय: 48–72 घंटे।',
      submitButton: 'डायरेक्ट ब्रीफ़ तैयार करें',
      errorName: 'कृपया अपना नाम या ब्रांड का नाम लिखें।',
      errorContact: 'कृपया ईमेल, टेलीग्राम या इंस्टाग्राम हैंडल लिखें।',
      projectTypes: [
        'स्टोरफ्रंट और डायरेक्ट चेकआउट',
        'इंस्टाग्राम और डीएम ऑर्डर फ्लो',
        '3D / WebGL एजेंसी अनुभव',
        'क्रिएटर / ब्रांड पोर्टफोलियो',
      ],
    },
  },
};

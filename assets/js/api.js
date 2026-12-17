/**
 * Home Lab API Client
 * Exposes data-fetching functions for ping URLs and card links.
 * Currently backed by mock data; replace with real API endpoints later.
 */

window.HomeLabAPI = (() => {
  'use strict';

  const MOCK_PING_URLS = [
    {
      id: 'health-imdeepmind',
      name: 'imdeepmind.com',
      url: 'https://imdeepmind.com/'
    },
    {
      id: 'health-portfolio',
      name: 'Portfolio',
      url: 'https://portfolio.imdeepmind.com/'
    },
    {
      id: 'health-todo',
      name: 'Todo App',
      url: 'https://todo.imdeepmind.com/'
    },
    {
      id: 'health-ayo',
      name: 'ayo Storage',
      url: 'https://ayo.imdeepmind.com/'
    },
    {
      id: 'health-rocket',
      name: 'Rocket Platform',
      url: 'https://rocket.imdeepmind.com/'
    },
    {
      id: 'health-hocrox',
      name: 'Hocrox',
      url: 'https://hocrox.imdeepmind.com/'
    },
    {
      id: 'health-gallery',
      name: 'Photo Gallery',
      url: 'https://gallery.imdeepmind.com/'
    },
    {
      id: 'health-jellyfin',
      name: 'Jellyfin',
      url: 'http://watch.imdeepmind.com:8096/'
    }
  ];

  const MOCK_CARD_LINKS = [
    // --- Hosted Apps ---
    {
      id: 'app-imdeepmind',
      name: 'imdeepmind.com',
      url: 'https://imdeepmind.com/',
      description: 'Personal study notes, engineering blog, and portfolio by Abhishek Chatterjee.',
      iconBg: '#d9083c',
      iconText: 'IM'
    },
    {
      id: 'app-portfolio',
      name: 'Portfolio',
      url: 'https://portfolio.imdeepmind.com/',
      description: 'Personal investment portfolio tracker and analytics web application.',
      iconBg: '#0284c7',
      iconText: 'PF'
    },
    {
      id: 'app-todo',
      name: 'Todo App',
      url: 'https://todo.imdeepmind.com/',
      description: 'Minimalist TODO application with sleek design, micro-animations, and shortcuts.',
      iconBg: '#10b981',
      iconText: 'TD'
    },
    {
      id: 'app-ayo',
      name: 'ayo Storage',
      url: 'https://ayo.imdeepmind.com/',
      description: 'Self-hosted, end-to-end encrypted, multi-cloud storage platform by Abhishek.',
      iconBg: '#d9083c',
      iconText: 'AY'
    },
    {
      id: 'app-rocket',
      name: 'Rocket Platform',
      url: 'https://rocket.imdeepmind.com/',
      description: 'Configuration-driven open-source platform for rapidly building backend APIs.',
      iconBg: '#8b5cf6',
      iconText: '🚀'
    },
    {
      id: 'app-utility-tools',
      name: 'Utility Tools',
      url: 'https://imdeepmind.com/utility-tools/',
      description: 'Curated developer tool collection: encoders, formatters, hashes, and generators.',
      iconBg: '#06b6d4',
      iconText: 'UT'
    },
    {
      id: 'app-hocrox',
      name: 'Hocrox',
      url: 'https://hocrox.imdeepmind.com/',
      description: 'High performance data preprocessing & augmentation pipeline for deep learning.',
      iconBg: '#f59e0b',
      iconText: 'HX'
    },
    {
      id: 'app-gallery',
      name: 'Photo Gallery',
      url: 'https://gallery.imdeepmind.com/',
      description: 'Landscape, travel, and nature photography gallery from road trips and hikes.',
      iconBg: '#ec4899',
      iconText: 'GL'
    },

    // --- Inboxes & Email ---
    {
      id: 'email-imdeepmind',
      name: 'abhishek@imdeepmind.com',
      url: 'https://mail.google.com/mail/u/?authuser=abhishek@imdeepmind.com',
      description: 'Primary custom domain email inbox on Google Workspace.',
      iconBg: '#d9083c',
      iconText: '@'
    },
    {
      id: 'email-gmail-infinity',
      name: 'infinityatme@gmail.com',
      url: 'https://mail.google.com/mail/u/?authuser=infinityatme@gmail.com',
      description: 'Personal Gmail inbox (infinityatme).',
      iconBg: '#ea4335',
      iconText: 'GM'
    },
    {
      id: 'email-gmail-jit',
      name: 'abhishekchatterjeejit@gmail.com',
      url: 'https://mail.google.com/mail/u/?authuser=abhishekchatterjeejit@gmail.com',
      description: 'Personal & academic Gmail inbox (abhishekchatterjeejit).',
      iconBg: '#ea4335',
      iconText: 'GM'
    },
    {
      id: 'email-proton',
      name: 'abhishek.chatterjee97@protonmail.com',
      url: 'https://mail.proton.me/u/0/inbox',
      description: 'End-to-end encrypted privacy mailbox on Proton Mail.',
      iconBg: '#6d4aff',
      iconText: 'PM'
    },

    // --- Media ---
    {
      id: 'media-jellyfin',
      name: 'Jellyfin',
      url: 'http://watch.imdeepmind.com:8096/',
      description: 'Self-hosted media system for streaming personal movies, shows, and audio.',
      iconBg: '#7c3aed',
      iconText: 'JF'
    },
    {
      id: 'media-youtube',
      name: 'YouTube',
      url: 'https://www.youtube.com',
      description: 'Video sharing platform, tutorials, tech channels, and subscriptions.',
      iconBg: '#ff0000',
      iconText: 'YT'
    },
    {
      id: 'media-ytmusic',
      name: 'YouTube Music',
      url: 'https://music.youtube.com',
      description: 'Music streaming, playlists, favorites, and albums.',
      iconBg: '#dc2626',
      iconText: 'YM'
    },

    // --- Security & Passwords ---
    {
      id: 'sec-protonpass',
      name: 'Proton Pass',
      url: 'https://pass.proton.me',
      description: 'Encrypted password manager, credit cards, passkeys, and identity vault.',
      iconBg: '#6d4aff',
      iconText: 'PP'
    },

    // --- Cloud & Databases ---
    {
      id: 'cloud-aws',
      name: 'AWS Console',
      url: 'https://console.aws.amazon.com/',
      description: 'Amazon Web Services cloud console: EC2, S3, Route53, and IAM.',
      iconBg: '#ff9900',
      iconText: 'AWS'
    },
    {
      id: 'cloud-gdrive',
      name: 'Google Drive',
      url: 'https://drive.google.com/',
      description: 'Cloud document storage, spreadsheets, shared folders, and backups.',
      iconBg: '#34a853',
      iconText: 'GD'
    },
    {
      id: 'cloud-mongodb',
      name: 'MongoDB Atlas',
      url: 'https://cloud.mongodb.com/',
      description: 'Fully managed multi-cloud document database clusters and metrics.',
      iconBg: '#00ed64',
      iconText: 'MG'
    },
    {
      id: 'cloud-upstash',
      name: 'Upstash',
      url: 'https://console.upstash.com/',
      description: 'Serverless Redis, Kafka, and Vector databases with per-request pricing.',
      iconBg: '#00e9a3',
      iconText: 'UP'
    },
    {
      id: 'cloud-vercel',
      name: 'Vercel',
      url: 'https://vercel.com/dashboard',
      description: 'Frontend cloud platform, Next.js deployments, preview URLs, and analytics.',
      iconBg: '#171717',
      iconText: '▲'
    },
    {
      id: 'cloud-netlify',
      name: 'Netlify',
      url: 'https://app.netlify.com/',
      description: 'Serverless web hosting, continuous deployment, DNS, and edge functions.',
      iconBg: '#00c7b7',
      iconText: 'NT'
    }
  ];

  async function fetchPingUrls() {
    return MOCK_PING_URLS.map(item => ({ ...item }));
  }

  async function fetchCardLinks() {
    return MOCK_CARD_LINKS.map(item => ({ ...item }));
  }

  return {
    fetchPingUrls,
    fetchCardLinks
  };
})();

import React from 'react';
import { useNavigate } from 'react-router-dom';
import Logo from '../Header/Logo';

const footerLinkSections = [
  {
    title: 'Interview',
    links: [
      { label: '모의 면접 (AI)', path: '/interview/practice' },
      { label: '실전 면접', path: '/interview/real' },
    ],
  },
  {
    title: 'Archive',
    links: [
      { label: 'All', path: '/study?category=all' },
      { label: 'CS', path: '/study?category=cs' },
      { label: 'Language', path: '/study?category=language' },
      { label: 'Docs', path: '/study?category=docs' },
    ],
  },
  {
    title: 'Community',
    links: [
      { label: '최신 글', path: '/community' },
    ],
  },
  {
    title: 'My Page',
    links: [
      { label: '대시보드', path: '/mypage' },
      { label: 'AI 면접 기록', path: '/mypage/ai-log' },
      { label: 'CS 지식 질문 기록', path: '/mypage/cs-log' },
      { label: '포트폴리오 관리', path: '/mypage/portfolio' },
    ],
  },
  {
    title: 'DADAP',
    links: [
      { label: 'About', path: '/about' },
      { label: 'Contact', path: '/support/contact' },
      { label: 'Privacy Policy', path: '/support/privacy-policy' },
    ],
  },
];

const Footer: React.FC = () => {
  const navigate = useNavigate();

  const handleNavigate = (path: string) => navigate(path);

  return (
    <footer className="w-full bg-black border-t border-white/10 py-10 px-4 md:px-8 flex-shrink-0 z-50">
      <div className="max-w-7xl mx-auto">
        
        {/* Top section with categorized links */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-8 items-start">
          
          {/* Column 1: Logo & Intro */}
          <div className="col-span-2 sm:col-span-3 lg:col-span-1">
            <Logo className="text-xl text-white mb-3" />
            <p className="text-zinc-500 text-xs max-w-xs pt-1">
              Prove your value with our AI interview solution.
            </p>
          </div>

          {/* Link Columns */}
          {footerLinkSections.map((section) => (
            <div key={section.title}>
              <h3 className="text-sm font-semibold text-white mb-3 tracking-wider">{section.title}</h3>
              <ul className="space-y-1.5">
                {section.links.map((link) => (
                  <li key={link.label}>
                    <button
                      onClick={() => handleNavigate(link.path)}
                      className="text-zinc-500 hover:text-white text-xs transition-colors duration-200 text-left"
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        
        {/* Bottom section with copyright */}
        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col md:flex-row items-center justify-between text-center md:text-left">
          <p className="text-xs text-zinc-500 font-mono">
            &copy; {new Date().getFullYear()} DADAP. All rights reserved.
          </p>
          <p className="text-xs text-zinc-600 mt-4 md:mt-0">
            Powered by AI, designed for you.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
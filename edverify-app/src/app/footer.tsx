// src/app/components/Footer.tsx

import React from 'react';
import { Facebook, Twitter, Linkedin, Rss } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-gray-800 text-gray-400 py-12 px-4">
      <div className="container mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Column 1: Product Links */}
          <div>
            <h5 className="font-semibold text-white mb-4">EDVERIFY</h5>
            <ul className="space-y-2">
              <li><a href="#" className="hover:text-white">Student Dashboard</a></li>
              <li><a href="#" className="hover:text-white">Organization Portal</a></li>
              <li><a href="#" className="hover:text-white">How It Works</a></li>
              <li><a href="#" className="hover:text-white">Report a Claim</a></li>
            </ul>
          </div>

          {/* Column 2: About EdVerify */}
          <div>
            <h5 className="font-semibold text-white mb-4">ABOUT US</h5>
            <ul className="space-y-2">
              <li><a href="#" className="hover:text-white">About EdVerify</a></li>
              <li><a href="#" className="hover:text-white">Our Mission</a></li>
              <li><a href="#" className="hover:text-white">Careers</a></li>
              <li><a href="#" className="hover:text-white">Newsroom</a></li>
              <li><a href="#" className="hover:text-white">Technology</a></li>
            </ul>
          </div>

          {/* Column 3: Support & Follow Us */}
          <div>
            <h5 className="font-semibold text-white mb-4">SUPPORT</h5>
            <ul className="space-y-2 mb-8">
              <li><a href="#" className="hover:text-white">Contact Us</a></li>
              <li><a href="#" className="hover:text-white">Blog</a></li>
            </ul>

            <h5 className="font-semibold text-white mb-4">FOLLOW US</h5>
            <div className="flex space-x-4">
              <a href="#" aria-label="Facebook"><Facebook className="hover:text-white" /></a>
              <a href="#" aria-label="Twitter"><Twitter className="hover:text-white" /></a>
              <a href="#" aria-label="LinkedIn"><Linkedin className="hover:text-white" /></a>
              <a href="#" aria-label="RSS"><Rss className="hover:text-white" /></a>
            </div>
          </div>
        </div>

        <hr className="my-8 border-gray-700" />

        {/* Bottom Bar */}
        <div className="flex flex-col md:flex-row md:justify-between items-center text-sm">
          <ul className="flex flex-wrap justify-center space-x-4 mb-4 md:mb-0">
            <li><a href="#" className="hover:text-white">Legal Notices</a></li>
            <li><a href="#" className="hover:text-white">Privacy Policy</a></li>
            <li><a href="#" className="hover:text-white">Terms of Service</a></li>
            <li><a href="#" className="hover:text-white">Cookie Settings</a></li>
          </ul>
          <p className="mt-4 md:mt-0">© 2025 EdVerify, Inc. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
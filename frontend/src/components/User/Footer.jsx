import React from "react";
import { FaFacebookF, FaTwitter, FaYoutube, FaInstagram } from "react-icons/fa";
import logolight from "../../assets/logolight.png";

const Footer = () => {
  return (
    <footer className="bg-primary text-white px-12 py-6">
      {/* Main Footer Content */}
      <div className=" mx-auto grid grid-cols-1 md:grid-cols-4  place-items-center md:place-items-start">
        {/* Brand Section */}
        <aside>
          <div className="flex items-center gap-2 mb-4">
            <img src={logolight} alt="Logo" />
          </div>
          <p className="text-sm opacity-80 max-sm:hidden">
            "Connect with like-minded travelers! Find your perfect travel buddy,
            plan trips, share experiences, and explore destinations together.
            Enjoy verified profiles, safe connections, and unforgettable
            adventures - all in one platform."
          </p>

          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-4">Connect with us on</h3>
            <div className="flex gap-4">
              <a className="btn btn-circle btn-outline btn-sm hover:bg-white hover:text-primary">
                <FaFacebookF />
              </a>
              <a className="btn btn-circle btn-outline btn-sm hover:bg-white hover:text-primary">
                <FaTwitter />
              </a>
              <a className="btn btn-circle btn-outline btn-sm hover:bg-white hover:text-primary">
                <FaYoutube />
              </a>
              <a className="btn btn-circle btn-outline btn-sm hover:bg-white hover:text-primary">
                <FaInstagram />
              </a>
            </div>
          </div>
        </aside>

        {/* Links Sections */}
        <nav>
          <h6 className="text-white text-lg mb-4">Quick Links</h6>
          <a className="opacity-80 block mb-2 no-underline hover:text-lg transition-all cursor-pointer">
            Home
          </a>
          <a className="opacity-80 block mb-2 no-underline hover:text-lg transition-all cursor-pointer">
            Discover Buddy
          </a>
          <a className="opacity-80 block mb-2 no-underline hover:text-lg transition-all cursor-pointer">
            Trips
          </a>
          <a className="opacity-80 block mb-2 no-underline hover:text-lg transition-all cursor-pointer">
            Travel Deals
          </a>
          <a className="opacity-80 block mb-2 no-underline hover:text-lg transition-all cursor-pointer">
            Community
          </a>
        </nav>

        <nav>
          <h6 className="text-white text-lg mb-4">Support</h6>
          <a className="opacity-80 block mb-2 no-underline hover:text-lg transition-all cursor-pointer">
            Contact Us
          </a>
          <a className="opacity-80 block mb-2 no-underline hover:text-lg transition-all cursor-pointer">
            FAQs
          </a>
        </nav>

        <nav>
          <h6 className="text-white text-lg mb-4">Resources</h6>
          <a className="opacity-80 block mb-2 no-underline hover:text-lg transition-all cursor-pointer">
            Blog
          </a>
          <a className="opacity-80 block mb-2 no-underline hover:text-lg transition-all cursor-pointer">
            Travel Guide
          </a>
        </nav>
      </div>

      {/* Bottom Bar */}
      <div className="max-w-7xl mx-auto pt-10 flex flex-col md:flex-row justify-between items-center gap-6">
        <aside>
          <p>© 2025 MATCHMEDUO All Right Reserved</p>
        </aside>

        <div className="flex flex-col md:flex-row items-center gap-6">
          <span className="font-bold tracking-widest text-xs">
            DOWNLOAD MATCHMEDUO APP
          </span>
          <div className="flex gap-4">
            <button className="btn bg-white text-black hover:bg-gray-200 rounded-full px-6 flex items-center gap-2 h-12">
              <img
                src="https://upload.wikimedia.org/wikipedia/commons/3/31/Apple_logo_white.svg"
                className="w-5 invert"
                alt="Apple"
              />
              <div className="text-left">
                <div className="text-[10px]">Download on the</div>
                <div className="text-sm font-bold">App Store</div>
              </div>
            </button>

            <button className="btn bg-white text-black hover:bg-gray-200 rounded-full px-6 flex items-center gap-2 h-12">
              <img
                src="https://upload.wikimedia.org/wikipedia/commons/7/78/Google_Play_Store_badge_EN.svg"
                className="w-24"
                alt="Google Play"
              />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

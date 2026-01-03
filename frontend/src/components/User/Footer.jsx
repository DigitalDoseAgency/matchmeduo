import React from "react";
import { Link } from "react-router-dom";
import { FaFacebookF, FaTwitter, FaYoutube, FaInstagram } from "react-icons/fa";
import logolight from "../../assets/logolight.png";

const Footer = () => {
  const socialLinks = [
    { icon: FaFacebookF, href: "#" },
    { icon: FaTwitter, href: "#" },
    { icon: FaYoutube, href: "#" },
    { icon: FaInstagram, href: "#" },
  ];

  const quickLinks = [
    { name: "Home", path: "/" },
    { name: "Discover Buddy", path: "/discover" },
    { name: "Trips", path: "/trips" },
    { name: "Travel Deals", path: "#" },
    { name: "Community", path: "#" },
  ];

  const supportLinks = [
    { name: "Contact Us", path: "#" },
    { name: "FAQs", path: "#" },
    { name: "Help Center", path: "#" },
  ];

  const resourceLinks = [
    { name: "Blog", path: "#" },
    { name: "Travel Guide", path: "#" },
    { name: "Safety Tips", path: "#" },
  ];

  const FooterSection = ({ title, links }) => (
    <div>
      <h6 className="text-white text-base font-semibold mb-4">{title}</h6>
      <div className="space-y-2">
        {links.map((link, index) => (
          <Link
            key={index}
            to={link.path}
            className="opacity-80 block hover:opacity-100 transition-opacity cursor-pointer"
          >
            {link.name}
          </Link>
        ))}
      </div>
    </div>
  );

  const AppButton = ({ emoji, store, action }) => (
    <button className="btn bg-white text-black hover:bg-gray-100 max-sm:rounded-3xl rounded-xl px-4 py-2 flex items-center gap-2 h-10 text-xs">
      <span className="text-lg">{emoji}</span>
      <div className="text-left">
        <div className="text-[10px]">{action}</div>
        <div className="text-xs font-bold">{store}</div>
      </div>
    </button>
  );

  return (
    <footer className="bg-primary text-white px-4 sm:px-8 lg:px-12 py-8">
      <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-center sm:text-left">
        {/* Brand Section */}
        <div className="sm:col-span-2 lg:col-span-1">
          <div className="flex items-center justify-center sm:justify-start gap-2 mb-4">
            <img src={logolight} alt="Logo" className="h-8" />
          </div>
          <p className="text-sm opacity-80 mb-6 max-w-xs mx-auto sm:mx-0">
            Connect with like-minded travelers! Find your perfect travel buddy
            and explore destinations together.
          </p>
          <div>
            <h3 className="text-base font-semibold mb-3">Connect with us</h3>
            <div className="flex gap-3 justify-center sm:justify-start">
              {socialLinks.map((social, index) => {
                const IconComponent = social.icon;
                return (
                  <Link
                    key={index}
                    to={social.href}
                    className="btn btn-circle btn-outline btn-sm hover:bg-white hover:text-primary"
                  >
                    <IconComponent />
                  </Link>
                );
              })}
            </div>
          </div>
        </div>

        <FooterSection title="Quick Links" links={quickLinks} />
        <FooterSection title="Support" links={supportLinks} />
        <FooterSection title="Resources" links={resourceLinks} />
      </div>

      {/* Bottom Bar */}
      <div className="max-w-7xl mx-auto pt-8 mt-8 border-t border-white/20 flex flex-col lg:flex-row justify-between items-center gap-6">
        <p className="text-sm opacity-80">
          © 2025 MATCHMEDUO All Rights Reserved
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-4">
          <span className="font-semibold text-xs tracking-wide">
            DOWNLOAD APP
          </span>
          <div className="flex flex-col sm:flex-row gap-3">
            <AppButton emoji="📱" store="App Store" action="Download on" />
            <AppButton emoji="🤖" store="Google Play" action="Get it on" />
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

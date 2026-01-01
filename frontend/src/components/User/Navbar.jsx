import logolight from "../../assets/logolight.png";
import logodark from "../../assets/logodark.png";
import { Link } from "react-router-dom";
import { TbCrown } from "react-icons/tb";
import { RiNotificationLine } from "react-icons/ri";
import { useEffect, useState } from "react";
import { IoMdClose, IoMdMenu } from "react-icons/io";

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Discover Buddy", path: "/discover" },
    { name: "Trips", path: "/trips" },
    { name: "Travel Deals", path: "#" },
    { name: "Community", path: "#" },
  ];
  const btnClass = `btn shadow-none ${
    isScrolled ? "bg-accent text-white" : "bg-white text-primary"
  }`;
  const closeMenu = () => setIsOpen(false);

  return (
    <div
      className={`fixed top-0 left-0 w-full duration-200 ${
        isScrolled ? "bg-white" : "bg-transparent"
      } ${isOpen ? "bg-white" : ""} z-100`}
    >
      <nav
        className={`flex items-center justify-between px-8 py-2 mx-auto ${
          isScrolled ? "text-accent" : "text-white"
        }`}
      >
        <Link to="/" className="ml-4">
          <img src={isScrolled || isOpen ? logodark : logolight} alt="Logo" />
        </Link>

        <div className="hidden md:flex items-center space-x-8 pt-4">
          {navLinks.map((link) => (
            <Link key={link.name} to={link.path}>
              {link.name}
            </Link>
          ))}
          <Link to="/" className={btnClass}>
            <TbCrown />
            Go Premium
          </Link>
          <Link to="/">
            <RiNotificationLine />
          </Link>
          <Link to="/">Profile</Link>
          <Link to="/auth" className={btnClass}>
            Login
          </Link>
        </div>
        {/* Mobile Menu */}
        <div className="md:hidden flex items-center space-x-4">
          <Link to="/" className={`${isOpen ? "hidden" : "block"}`}>
            <RiNotificationLine className="text-xl" />
          </Link>
          <button onClick={() => setIsOpen(!isOpen)} className="text-2xl">
            {isOpen ? (
              <IoMdClose className="bg-white text-accent" />
            ) : (
              <IoMdMenu />
            )}
          </button>
          {isOpen && (
            <div className="absolute top-full left-0 w-full bg-white text-primary shadow-lg">
              <div className="flex flex-col p-4">
                {navLinks.map((link) => (
                  <Link
                    key={link.name}
                    to={link.path}
                    onClick={closeMenu}
                    className="p-2 hover:bg-accent hover:text-white rounded-sm transition-colors"
                  >
                    {link.name}
                  </Link>
                ))}
                <Link
                  to="/"
                  onClick={closeMenu}
                  className="p-2 hover:bg-accent hover:text-white rounded-sm transition-colors"
                >
                  Profile
                </Link>
                <div className="pt-4 space-y-2">
                  <Link
                    to="/auth"
                    className="btn bg-accent text-white w-full"
                    onClick={closeMenu}
                  >
                    Login
                  </Link>
                  <Link
                    to="/"
                    className="btn bg-white text-accent border-accent w-full"
                    onClick={closeMenu}
                  >
                    <TbCrown />
                    Go Premium
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </nav>
    </div>
  );
};

export default Navbar;

import React from 'react';

const Footer = () => {
    return (
        <footer className="bg-bg-elevated text-text-primary py-16 px-10 border-t border-border-base">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between gap-12">
                
                {/* Left Section */}
                <div className="md:w-1/2 flex flex-col gap-4">
                    <div>
                        <h2 className="text-3xl font-black tracking-tighter text-text-primary">NOVA</h2>
                        <h3 className="text-lg font-semibold text-text-secondary mt-1">Neural Optimization & Vision Analytics</h3>
                    </div>
                    <p className="text-text-secondary leading-relaxed font-medium mt-2 max-w-md">
                        AI-powered Smart Traffic Management System.
                    </p>
                </div>

                {/* Right Section */}
                <div className="md:w-1/2 flex flex-col sm:flex-row justify-between md:justify-end gap-12 md:gap-24">
                    
                    {/* Column 1 - About */}
                    <div className="flex flex-col gap-4">
                        <h4 className="text-lg font-bold text-text-primary mb-2">Team</h4>
                        <ul className="flex flex-col gap-3 font-medium text-text-secondary">
                            <li><a href="https://github.com/swayaam03" className="hover:text-text-primary transition-colors duration-200">Swayam Kandarkar</a></li>
                            <li><a href="https://github.com/joshuamanjaly" className="hover:text-text-primary transition-colors duration-200">Joshua Joseph</a></li>
                            <li><a href="https://github.com/Rahilk18" className="hover:text-text-primary transition-colors duration-200">Rahil Kirtikar</a></li>
                            <li><a href="" className="hover:text-text-primary transition-colors duration-200">Slani Fernandes</a></li>
                        </ul>
                    </div>

                    {/* Column 2 - Contact */}
                    <div className="flex flex-col gap-4">
                        <h4 className="text-lg font-bold text-text-primary mb-2">Contact</h4>
                        <ul className="flex flex-col gap-3 font-medium text-text-secondary">
                            <li>
                                <a href="mailto:nova.traffic.ai@gmail.com" className="hover:text-text-primary transition-colors duration-200">
                                    nova@gmail.com
                                </a>
                            </li>
                            <li>
                                <a href="https://github.com/swayaam03/NOVA" target="_blank" rel="noopener noreferrer" className="hover:text-text-primary transition-colors duration-200">
                                    github.com/NOVA
                                </a>
                            </li>
                            <li>
                                <span className="hover:text-text-primary transition-colors duration-200 cursor-pointer">
                                    +91 93241 16476
                                </span>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>

            {/* Bottom Section */}
            <div className="max-w-7xl mx-auto mt-16 pt-8 border-t border-border-base text-center md:text-left">
                <p className="text-text-muted font-medium text-sm">
                    © 2026 NOVA – Smart Traffic Optimization System
                </p>
            </div>
        </footer>
    );
};

export default Footer;

import { motion } from 'framer-motion';
import { Award, Globe, Heart, Shield, Users, Zap } from 'lucide-react';

const About = () => {
    return (
        <div className="min-h-screen pt-24 pb-20">
            {/* Hero Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center mb-20">
                <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-5xl md:text-7xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 mb-6"
                >
                    Redefining the Sky.
                </motion.h1>
                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="text-xl text-gray-400 max-w-3xl mx-auto"
                >
                    Welcome to SkyHigh Airlines. We don't just fly; we curate experiences.
                    From the moment you click to the moment you land, perfection is our baseline.
                </motion.p>
            </div>

            {/* Features Grid */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {[
                        { icon: Globe, title: "Global Reach", desc: "Connecting 150+ destinations with seamless precision." },
                        { icon: Heart, title: "Passenger First", desc: "Your comfort is our obsession. Every seat is a throne." },
                        { icon: Zap, title: "Next-Gen Tech", desc: "State-of-the-art fleet with eco-friendly innovations." },
                        { icon: Shield, title: "Safety Assured", desc: "Rated #1 in safety for 5 consecutive years." },
                        { icon: Award, title: "Award Winning", desc: "Voted Best Airline Experience 2025." },
                        { icon: Users, title: "Expert Crew", desc: "Trained by the best to serve the best." }
                    ].map((item, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, scale: 0.9 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1 }}
                            className="bg-[#1a1a1e] border border-white/5 p-8 rounded-3xl hover:border-blue-500/30 transition duration-300 group"
                        >
                            <div className="bg-blue-500/10 w-fit p-4 rounded-2xl mb-6 group-hover:scale-110 transition">
                                <item.icon className="h-8 w-8 text-blue-400" />
                            </div>
                            <h3 className="text-xl font-bold text-white mb-3">{item.title}</h3>
                            <p className="text-gray-400">{item.desc}</p>
                        </motion.div>
                    ))}
                </div>
            </div>

            {/* Story Section */}
            <div className="bg-white text-black py-20 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-1/2 h-full bg-blue-50/50 skew-x-12 transform translate-x-20"></div>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                        <div>
                            <h2 className="text-4xl font-bold mb-6">Our Journey</h2>
                            <p className="text-lg text-gray-700 leading-relaxed mb-6">
                                Started in a garage with a dream and a single propeller plane, SkyHigh has evolved into a global titan of aviation. We believe travel isn't just about moving from A to B—it's about the magic in between.
                            </p>
                            <p className="text-lg text-gray-700 leading-relaxed">
                                Today, we are proud to serve millions of happy travelers, turning vacations into memories and business trips into successes. Join us, and see the world differently.
                            </p>
                        </div>
                        <div className="relative">
                            <div className="aspect-video bg-gray-200 rounded-3xl overflow-hidden shadow-2xl transform rotate-3 hover:rotate-0 transition duration-500">
                                {/* Placeholder for a cool image */}
                                <div className="w-full h-full bg-gradient-to-br from-blue-600 to-purple-700 flex items-center justify-center text-white text-2xl font-bold">
                                    SkyHigh Legacy
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer CTA */}
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center pt-20">
                <h2 className="text-3xl font-bold text-white mb-8">Ready to fly with the best?</h2>
                <button className="bg-white text-black font-bold py-4 px-10 rounded-full text-lg hover:bg-gray-200 transition shadow-lg shadow-white/10">
                    Explore Flights
                </button>
            </div>
        </div>
    );
};

export default About;

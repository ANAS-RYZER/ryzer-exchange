import { Button } from "@/components/ui/button";
import { TrendingUp, Lock, Zap, BarChart3, ArrowRight, Shield, Users, Globe } from "lucide-react";

export default function Home() {
  const indianMarkets = [
    { symbol: "MREI/INR", name: "Mumbai Real Estate Index", price: "₹10,50,000", change: "+2.4%", volume: "₹2.1Cr" },
    { symbol: "HREI/INR", name: "Hyderabad Real Estate Index", price: "₹6,70,000", change: "+1.8%", volume: "₹1.8Cr" },
    { symbol: "BREI/INR", name: "Bangalore Real Estate Index", price: "₹7,73,333", change: "+3.2%", volume: "₹1.5Cr" },
  ];

  const features = [
    {
      icon: Shield,
      title: "Bank-Level Security",
      description: "Military-grade encryption and multi-factor authentication protect your assets 24/7.",
    },
    {
      icon: Zap,
      title: "Instant Trading",
      description: "Execute trades in milliseconds with our lightning-fast matching engine.",
    },
    {
      icon: Globe,
      title: "Global Access",
      description: "Trade 500+ cryptocurrencies with market depth from top global exchanges.",
    },
    {
      icon: BarChart3,
      title: "Advanced Analytics",
      description: "Professional-grade charting tools and real-time market insights at your fingertips.",
    },
    {
      icon: Users,
      title: "Expert Support",
      description: "24/7 dedicated support team ready to assist you in Hindi and English.",
    },
    {
      icon: TrendingUp,
      title: "Low Fees",
      description: "Industry-leading fees as low as 0.1% with zero hidden charges.",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-purple-50 to-white">
      {/* Hero Section */}
      <section className="pt-20 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-block mb-4 px-4 py-2 bg-purple-100 rounded-full">
            <span className="text-sm font-semibold text-purple-700">🚀 Trade Smarter, Not Harder</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-bold mb-6 text-gray-900">
            Trade with <span className="bg-gradient-to-r from-purple-600 to-purple-400 bg-clip-text text-transparent">Confidence</span> on Ryzer
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto leading-relaxed">
            India's most secure and intuitive cryptocurrency trading platform. Start trading with zero hassle, zero compromises.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-700 hover:to-purple-600 text-white px-8 py-6 text-lg">
              Start Trading
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
            <Button variant="outline" size="lg" className="border-2 border-purple-200 text-purple-600 hover:bg-purple-50 px-8 py-6 text-lg">
              View Live Markets
            </Button>
          </div>
        </div>
      </section>

      {/* Market Ticker */}
      <section id="markets" className="py-12 bg-white border-y border-purple-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-sm font-semibold text-purple-600 mb-6">LIVE MARKET DATA (INR)</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {indianMarkets.map((market) => (
              <div key={market.symbol} className="bg-gradient-to-br from-purple-50 to-white border border-purple-100 rounded-xl p-6 hover:shadow-lg transition cursor-pointer">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <p className="text-xs font-semibold text-gray-500 uppercase">{market.symbol}</p>
                    <p className="text-lg font-semibold text-gray-900 mt-1">{market.name}</p>
                  </div>
                  <TrendingUp className="w-5 h-5 text-green-500" />
                </div>
                <div className="space-y-3">
                  <div>
                    <p className="text-2xl font-bold text-gray-900">{market.price}</p>
                    <p className="text-sm font-semibold text-green-600 mt-1">{market.change}</p>
                  </div>
                  <p className="text-xs text-gray-500">Vol: {market.volume}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">Why Choose Ryzer?</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">Everything you need for confident cryptocurrency trading</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <div key={idx} className="bg-white border border-purple-100 rounded-xl p-8 hover:shadow-xl hover:border-purple-200 transition">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-100 to-purple-50 rounded-lg flex items-center justify-center mb-5">
                    <Icon className="w-6 h-6 text-purple-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">{feature.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-gradient-to-r from-purple-600 to-purple-500 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 text-center">
            <div>
              <p className="text-4xl font-bold mb-2">500K+</p>
              <p className="text-purple-100">Active Traders</p>
            </div>
            <div>
              <p className="text-4xl font-bold mb-2">₹5000Cr+</p>
              <p className="text-purple-100">Daily Volume</p>
            </div>
            <div>
              <p className="text-4xl font-bold mb-2">500+</p>
              <p className="text-purple-100">Cryptocurrencies</p>
            </div>
            <div>
              <p className="text-4xl font-bold mb-2">99.99%</p>
              <p className="text-purple-100">Uptime</p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">Simple, Transparent Pricing</h2>
          <p className="text-xl text-gray-600">No hidden fees, no surprises. Just honest pricing for serious traders.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {[
            { name: "Starter", fee: "0.15%", volume: "Unlimited", features: ["Spot Trading", "Real-time Charts", "Email Support"] },
            { name: "Pro", fee: "0.10%", volume: "Unlimited", features: ["Advanced Charts", "Priority Support", "API Access"], featured: true },
            { name: "Elite", fee: "0.05%", volume: "Unlimited", features: ["Dedicated Manager", "VIP Support", "Custom Tools"] },
          ].map((plan, idx) => (
            <div key={idx} className={`rounded-xl p-8 border transition ${plan.featured ? "bg-gradient-to-br from-purple-50 to-white border-2 border-purple-300 shadow-xl" : "bg-white border border-purple-100"}`}>
              {plan.featured && <div className="inline-block mb-4 px-3 py-1 bg-purple-600 text-white text-xs font-bold rounded-full">POPULAR</div>}
              <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
              <p className="text-4xl font-bold text-purple-600 mb-1">{plan.fee}</p>
              <p className="text-gray-600 text-sm mb-6">per trade</p>
              <ul className="space-y-3 mb-8">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-center text-gray-700">
                    <span className="w-2 h-2 bg-purple-600 rounded-full mr-3"></span>
                    {feature}
                  </li>
                ))}
              </ul>
              <Button className={`w-full ${plan.featured ? "bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-700 hover:to-purple-600 text-white" : "border-2 border-purple-200 text-purple-600 hover:bg-purple-50"}`}>
                Choose Plan
              </Button>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-purple-50 to-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">Ready to Start Trading?</h2>
          <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
            Join thousands of Indian traders who have already discovered the Ryzer difference. Get ₹500 welcome bonus on signup.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-700 hover:to-purple-600 text-white px-10 py-6 text-lg">
              Create Account Now
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </div>
          <p className="text-sm text-gray-500 mt-6">No credit card required. Verify with Aadhaar in 2 minutes.</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-purple-100 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-r from-purple-600 to-purple-400 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">R</span>
                </div>
                <span className="font-bold text-gray-900">Ryzer</span>
              </div>
              <p className="text-gray-600 text-sm">Trade crypto with confidence</p>
            </div>
            <div>
              <p className="font-semibold text-gray-900 mb-4">Product</p>
              <ul className="space-y-2 text-sm text-gray-600">
                <li><a href="#" className="hover:text-purple-600">Markets</a></li>
                <li><a href="#" className="hover:text-purple-600">Trading</a></li>
                <li><a href="#" className="hover:text-purple-600">API</a></li>
              </ul>
            </div>
            <div>
              <p className="font-semibold text-gray-900 mb-4">Company</p>
              <ul className="space-y-2 text-sm text-gray-600">
                <li><a href="#" className="hover:text-purple-600">About</a></li>
                <li><a href="#" className="hover:text-purple-600">Blog</a></li>
                <li><a href="#" className="hover:text-purple-600">Careers</a></li>
              </ul>
            </div>
            <div>
              <p className="font-semibold text-gray-900 mb-4">Support</p>
              <ul className="space-y-2 text-sm text-gray-600">
                <li><a href="#" className="hover:text-purple-600">Help Center</a></li>
                <li><a href="#" className="hover:text-purple-600">Contact</a></li>
                <li><a href="#" className="hover:text-purple-600">Status</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-purple-100 pt-8 flex justify-between items-center">
            <p className="text-sm text-gray-600">© 2025 Ryzer. All rights reserved.</p>
            <div className="flex gap-6">
              <a href="#" className="text-gray-600 hover:text-purple-600 text-sm">Privacy</a>
              <a href="#" className="text-gray-600 hover:text-purple-600 text-sm">Terms</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
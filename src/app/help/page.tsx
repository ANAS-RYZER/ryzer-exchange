"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Mail, MessageSquare, Phone, Clock, AlertCircle, CheckCircle, ChevronDown } from 'lucide-react';
import { useState } from "react";

type FaqItem = {
  id: string;
  question: string;
  answer: string;
  isOpen: boolean;
};

export default function HelpPage() {
  const [activeTab, setActiveTab] = useState('faq');
  const [faqs, setFaqs] = useState<FaqItem[]>([
    {
      id: 'reset-password',
      question: 'How do I reset my password?',
      answer: 'To reset your password, go to the login page and click on "Forgot Password". Enter your email address and follow the instructions sent to your email.',
      isOpen: false
    },
    {
      id: 'verify-account',
      question: 'How do I verify my account?',
      answer: 'To verify your account, go to your profile and click on the verification section. Follow the instructions to submit the required documents for verification.',
      isOpen: false
    },
    {
      id: 'payment-methods',
      question: 'What payment methods do you accept?',
      answer: 'We accept various payment methods including bank transfers, mobile money, and credit/debit cards. You can view all available options in the deposit/withdrawal section.',
      isOpen: false
    },
    {
      id: 'withdrawal-times',
      question: 'How long do withdrawals take?',
      answer: 'Withdrawal processing times vary by method. Bank transfers typically take 1-3 business days, while mobile money and e-wallet withdrawals are usually processed within 24 hours.',
      isOpen: false
    },
    {
      id: 'security-info',
      question: 'Is my personal information secure?',
      answer: 'Yes, we take security very seriously. All your personal and financial information is encrypted and stored securely. We comply with all relevant data protection regulations.',
      isOpen: false
    }
  ]);

  const toggleFaq = (id: string) => {
    setFaqs(prevFaqs => 
      prevFaqs.map(faq => 
        faq.id === id ? { ...faq, isOpen: !faq.isOpen } : faq
      )
    );
  };

  return (
    <div className="min-h-screen bg-white py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-emerald-500 to-emerald-600 bg-clip-text text-transparent inline-block">
            Help & Support
          </h1>
          <p className="text-gray-600 mt-3 max-w-2xl mx-auto">
            Find answers to common questions or get in touch with our support team for personalized assistance.
          </p>
        </div>

        {/* Tabs */}
        <div className="flex justify-center mb-8 border-b">
          <div className="flex space-x-1">
            <button
              onClick={() => setActiveTab('faq')}
              className={`px-6 py-3 text-sm font-medium rounded-t-lg transition-colors ${
                activeTab === 'faq' 
                  ? 'text-emerald-600 border-b-2 border-emerald-600' 
                  : 'text-gray-500 hover:text-emerald-500'
              }`}
            >
              FAQ
            </button>
            <button
              onClick={() => setActiveTab('contact')}
              className={`px-6 py-3 text-sm font-medium rounded-t-lg transition-colors ${
                activeTab === 'contact' 
                  ? 'text-emerald-600 border-b-2 border-emerald-600' 
                  : 'text-gray-500 hover:text-emerald-500'
              }`}
            >
              Contact Us
            </button>
          </div>
        </div>

        {/* FAQ Section */}
        {activeTab === 'faq' && (
          <div className="max-w-4xl mx-auto space-y-4">
            <div className="space-y-4">
              {faqs.map((faq) => (
                <Card key={faq.id} className="overflow-hidden border-gray-200 hover:border-emerald-300 transition-colors">
                  <button
                    onClick={() => toggleFaq(faq.id)}
                    className="w-full flex justify-between items-center p-6 text-left focus:outline-none"
                  >
                    <h3 className="text-lg font-medium text-gray-900">{faq.question}</h3>
                    <ChevronDown 
                      className={`w-5 h-5 text-gray-500 transition-transform ${
                        faq.isOpen ? 'transform rotate-180' : ''
                      }`}
                    />
                  </button>
                  {faq.isOpen && (
                    <div className="px-6 pb-6 pt-0 -mt-4">
                      <p className="text-gray-600">{faq.answer}</p>
                    </div>
                  )}
                </Card>
              ))}
            </div>

            <div className="mt-12 text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Still need help?</h3>
              <p className="text-gray-600 mb-6">Can't find what you're looking for? Our support team is here to help.</p>
              <Button 
                onClick={() => setActiveTab('contact')}
                className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white"
              >
                Contact Support
              </Button>
            </div>
          </div>
        )}

        {/* Contact Section */}
        {activeTab === 'contact' && (
          <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Get in Touch</h2>
                <p className="text-gray-600 mb-8">
                  Our support team is here to help you with any questions or concerns. Fill out the form or use one of the contact methods below.
                </p>
                
                <div className="space-y-6">
                  <div className="flex items-start">
                    <div className="bg-emerald-100 p-3 rounded-lg mr-4">
                      <Mail className="w-5 h-5 text-emerald-600" />
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900">Email Us</h3>
                      <p className="text-gray-600">support@ryzer.com</p>
                      <p className="text-sm text-gray-500 mt-1">We'll respond within 24 hours</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start">
                    <div className="bg-emerald-100 p-3 rounded-lg mr-4">
                      <Phone className="w-5 h-5 text-emerald-600" />
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900">Call Us</h3>
                      <p className="text-gray-600">+254 700 000000</p>
                      <p className="text-sm text-gray-500 mt-1">Monday - Friday, 9:00 AM - 5:00 PM EAT</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start">
                    <div className="bg-emerald-100 p-3 rounded-lg mr-4">
                      <MessageSquare className="w-5 h-5 text-emerald-600" />
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900">Live Chat</h3>
                      <p className="text-gray-600">Start a conversation</p>
                      <p className="text-sm text-gray-500 mt-1">Available 24/7</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <Card className="border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="text-xl">Send us a Message</CardTitle>
                  <CardDescription>We'll get back to you as soon as possible</CardDescription>
                </CardHeader>
                <CardContent>
                  <form className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                          Full Name
                        </label>
                        <Input id="name" placeholder="Your name" className="border-gray-300 focus:border-emerald-500" />
                      </div>
                      <div>
                        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                          Email Address
                        </label>
                        <Input id="email" type="email" placeholder="your@email.com" className="border-gray-300 focus:border-emerald-500" />
                      </div>
                    </div>
                    
                    <div>
                      <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-1">
                        Subject
                      </label>
                      <Input id="subject" placeholder="How can we help?" className="border-gray-300 focus:border-emerald-500" />
                    </div>
                    
                    <div>
                      <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">
                        Message
                      </label>
                      <Textarea 
                        id="message" 
                        placeholder="Describe your issue or question..." 
                        rows={5} 
                        className="border-gray-300 focus:border-emerald-500" 
                      />
                    </div>
                    
                    <div className="pt-2">
                      <Button 
                        type="submit" 
                        className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white"
                      >
                        Send Message
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </div>
            
            <div className="mt-16">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Helpful Resources</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="bg-emerald-100 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                      <AlertCircle className="w-6 h-6 text-emerald-600" />
                    </div>
                    <h3 className="font-medium text-gray-900 mb-2">Getting Started Guide</h3>
                    <p className="text-gray-600 text-sm">Learn how to make your first trade and navigate the platform.</p>
                  </CardContent>
                </Card>
                
                <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="bg-emerald-100 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                      <CheckCircle className="w-6 h-6 text-emerald-600" />
                    </div>
                    <h3 className="font-medium text-gray-900 mb-2">Account Verification</h3>
                    <p className="text-gray-600 text-sm">Step-by-step guide to verify your account and increase limits.</p>
                  </CardContent>
                </Card>
                
                <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="bg-emerald-100 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                      <Clock className="w-6 h-6 text-emerald-600" />
                    </div>
                    <h3 className="font-medium text-gray-900 mb-2">Transaction Status</h3>
                    <p className="text-gray-600 text-sm">Understand transaction processing times and how to track them.</p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import { Header } from "@/components/header";
import { AccessControlPanel } from "@/components/access-control-panel";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { motion } from "framer-motion";
import { Shield, Lock, Zap, Eye, Globe, FileKey } from "lucide-react";

const features = [
  {
    icon: Shield,
    title: "Fully Homomorphic Encryption",
    description: "All biometric data is encrypted using FHE, ensuring privacy even during computation.",
  },
  {
    icon: Lock,
    title: "On-Chain Verification",
    description: "Biometric matching happens entirely on-chain without revealing sensitive data.",
  },
  {
    icon: Zap,
    title: "Instant Authentication",
    description: "Fast and efficient biometric verification powered by Zama Protocol.",
  },
  {
    icon: Eye,
    title: "Zero Knowledge",
    description: "Access decisions are made without exposing any biometric information.",
  },
  {
    icon: Globe,
    title: "Decentralized",
    description: "No central authority can access or misuse your biometric data.",
  },
  {
    icon: FileKey,
    title: "Policy-Based Access",
    description: "Configurable access policies with encrypted threshold enforcement.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container py-8 space-y-12">
        {/* Hero Section */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-4 py-12"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 100 }}
            className="inline-block"
          >
            <div className="p-4 rounded-full bg-primary/10 border-2 border-primary/20 mb-4">
              <Shield className="w-12 h-12 text-primary" />
            </div>
          </motion.div>

          <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-primary via-primary/80 to-primary/60 bg-clip-text text-transparent">
            FHE Biometric Access Control
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Privacy-preserving biometric authentication using Fully Homomorphic
            Encryption on Ethereum Sepolia
          </p>
          
          <div className="flex flex-wrap justify-center gap-4 pt-4">
            <div className="px-4 py-2 rounded-full bg-primary/10 border border-primary/20">
              <span className="text-sm font-medium">Zama Protocol</span>
            </div>
            <div className="px-4 py-2 rounded-full bg-primary/10 border border-primary/20">
              <span className="text-sm font-medium">Ethereum Sepolia</span>
            </div>
            <div className="px-4 py-2 rounded-full bg-primary/10 border border-primary/20">
              <span className="text-sm font-medium">Next.js 15</span>
            </div>
          </div>
        </motion.section>

        {/* Access Control Panel */}
        <section>
          <AccessControlPanel />
        </section>

        {/* Features Grid */}
        <section className="py-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold mb-4">How It Works</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Advanced cryptographic techniques ensure your biometric data remains
              private throughout the entire authentication process.
            </p>
          </motion.div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="h-full hover:shadow-lg transition-all hover:border-primary/30">
                  <CardHeader>
                    <div className="p-3 rounded-lg bg-primary/10 w-fit mb-2">
                      <feature.icon className="w-6 h-6 text-primary" />
                    </div>
                    <CardTitle className="text-xl">{feature.title}</CardTitle>
                    <CardDescription>{feature.description}</CardDescription>
                  </CardHeader>
                </Card>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Technical Details */}
        <section className="py-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <Card className="border-2 border-primary/20 bg-gradient-to-br from-background to-secondary/20">
              <CardHeader>
                <CardTitle className="text-2xl">Technical Architecture</CardTitle>
                <CardDescription>
                  Understanding the privacy-preserving biometric system
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <h3 className="font-semibold flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary">
                        1
                      </div>
                      Biometric Capture
                    </h3>
                    <p className="text-sm text-muted-foreground pl-8">
                      User's biometric data is captured client-side and immediately
                      encrypted using FHE before transmission.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h3 className="font-semibold flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary">
                        2
                      </div>
                      On-Chain Storage
                    </h3>
                    <p className="text-sm text-muted-foreground pl-8">
                      Encrypted biometric templates are stored on Ethereum Sepolia,
                      maintaining privacy and decentralization.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h3 className="font-semibold flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary">
                        3
                      </div>
                      Homomorphic Matching
                    </h3>
                    <p className="text-sm text-muted-foreground pl-8">
                      Smart contracts perform similarity calculations on encrypted
                      data without ever decrypting it.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h3 className="font-semibold flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary">
                        4
                      </div>
                      Access Decision
                    </h3>
                    <p className="text-sm text-muted-foreground pl-8">
                      Grant/deny decisions are computed on encrypted data, ensuring
                      complete privacy throughout the process.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </section>

        {/* Footer */}
        <footer className="text-center py-8 text-sm text-muted-foreground border-t">
          <p>
            Built with Zama FHE, Next.js, and Ethereum Sepolia
          </p>
          <p className="mt-2">
            This is a demonstration project showcasing privacy-preserving biometric
            authentication
          </p>
        </footer>
      </main>
    </div>
  );
}


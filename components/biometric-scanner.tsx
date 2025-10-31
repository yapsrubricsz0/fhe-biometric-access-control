"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Fingerprint, Scan, CheckCircle2, XCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface BiometricScannerProps {
  onScanComplete?: () => void;
  isScanning: boolean;
  scanSuccess?: boolean | null;
}

export function BiometricScanner({
  onScanComplete,
  isScanning,
  scanSuccess,
}: BiometricScannerProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (isScanning) {
      setProgress(0);
      const interval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) {
            clearInterval(interval);
            onScanComplete?.();
            return 100;
          }
          return prev + 2;
        });
      }, 30);

      return () => clearInterval(interval);
    }
  }, [isScanning, onScanComplete]);

  return (
    <Card className="relative overflow-hidden border-2 border-primary/20 bg-gradient-to-br from-background to-secondary/20">
      <CardContent className="p-8">
        <div className="flex flex-col items-center justify-center space-y-6">
          {/* Scanner Animation */}
          <motion.div
            className="relative w-48 h-48 flex items-center justify-center"
            animate={isScanning ? { scale: [1, 1.05, 1] } : {}}
            transition={{ duration: 2, repeat: Infinity }}
          >
            {/* Outer ring */}
            <motion.div
              className="absolute inset-0 rounded-full border-4 border-primary/30"
              animate={
                isScanning
                  ? { scale: [1, 1.2, 1], opacity: [0.3, 0.1, 0.3] }
                  : {}
              }
              transition={{ duration: 2, repeat: Infinity }}
            />

            {/* Middle ring */}
            <motion.div
              className="absolute inset-4 rounded-full border-4 border-primary/50"
              animate={
                isScanning
                  ? { scale: [1, 1.15, 1], opacity: [0.5, 0.2, 0.5] }
                  : {}
              }
              transition={{ duration: 2, repeat: Infinity, delay: 0.3 }}
            />

            {/* Center icon */}
            <div className="relative z-10 p-8 rounded-full bg-primary/10 border-2 border-primary">
              <AnimatePresence mode="wait">
                {scanSuccess === null || scanSuccess === undefined ? (
                  <motion.div
                    key="fingerprint"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                  >
                    <Fingerprint
                      className={`w-16 h-16 ${
                        isScanning
                          ? "text-primary animate-pulse"
                          : "text-primary/50"
                      }`}
                    />
                  </motion.div>
                ) : scanSuccess ? (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0 }}
                  >
                    <CheckCircle2 className="w-16 h-16 text-green-500" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="error"
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0 }}
                  >
                    <XCircle className="w-16 h-16 text-red-500" />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Scanning line */}
            <AnimatePresence>
              {isScanning && (
                <motion.div
                  className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-primary to-transparent"
                  initial={{ top: 0, opacity: 0 }}
                  animate={{ top: "100%", opacity: [0, 1, 1, 0] }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                />
              )}
            </AnimatePresence>
          </motion.div>

          {/* Progress bar */}
          <div className="w-full max-w-xs">
            <div className="h-2 bg-secondary rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-primary to-primary/50"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
            <p className="text-center text-sm text-muted-foreground mt-2">
              {isScanning
                ? `Scanning... ${progress}%`
                : scanSuccess === true
                ? "Scan Complete"
                : scanSuccess === false
                ? "Scan Failed"
                : "Ready to Scan"}
            </p>
          </div>

          {/* Status text */}
          <AnimatePresence mode="wait">
            {isScanning && (
              <motion.div
                key="scanning"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex items-center gap-2 text-primary"
              >
                <Scan className="w-4 h-4 animate-pulse" />
                <span className="text-sm font-medium">
                  Analyzing biometric data...
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </CardContent>
    </Card>
  );
}


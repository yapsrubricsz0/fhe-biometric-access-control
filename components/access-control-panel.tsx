"use client";

import { useState, useEffect } from "react";
import { useAccount, useWriteContract, useReadContract, useWaitForTransactionReceipt } from "wagmi";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BiometricScanner } from "./biometric-scanner";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import { Fingerprint, UserPlus, Key, Activity, CheckCircle, XCircle, Loader2 } from "lucide-react";
import { MOCK_CONTRACT_ABI, MOCK_CONTRACT_ADDRESS } from "@/lib/contract";
import {
  generateBiometricData,
  addNoiseToBiometric,
  storeBiometricTemplate,
  retrieveBiometricTemplate,
  type BiometricData,
} from "@/lib/biometric-simulator";

export function AccessControlPanel() {
  const { address, isConnected } = useAccount();
  const { toast } = useToast();
  const [isScanning, setIsScanning] = useState(false);
  const [scanSuccess, setScanSuccess] = useState<boolean | null>(null);
  const [currentBiometric, setCurrentBiometric] = useState<BiometricData | null>(null);
  const [mode, setMode] = useState<"register" | "verify">("register");

  // Read if user is registered
  const { data: isRegistered, refetch: refetchIsRegistered } = useReadContract({
    address: MOCK_CONTRACT_ADDRESS,
    abi: MOCK_CONTRACT_ABI,
    functionName: "isRegistered",
    args: address ? [address] : undefined,
    query: {
      enabled: !!address,
    },
  });

  // Read attempt count
  const { data: attemptCount, refetch: refetchAttemptCount } = useReadContract({
    address: MOCK_CONTRACT_ADDRESS,
    abi: MOCK_CONTRACT_ABI,
    functionName: "getAttemptCount",
    query: {
      enabled: !!address && !!isRegistered,
    },
  });

  const { writeContract: registerBiometric, data: registerHash, isPending: isRegisterPending } = useWriteContract();
  const { writeContract: requestAccess, data: accessHash, isPending: isAccessPending } = useWriteContract();

  const { isLoading: isRegisterConfirming, isSuccess: isRegisterConfirmed } = useWaitForTransactionReceipt({
    hash: registerHash,
  });

  const { isLoading: isAccessConfirming, isSuccess: isAccessConfirmed } = useWaitForTransactionReceipt({
    hash: accessHash,
  });

  useEffect(() => {
    if (isRegisterConfirmed) {
      toast({
        title: "Registration Successful",
        description: "Your biometric template has been securely registered on-chain.",
      });
      setScanSuccess(true);
      refetchIsRegistered();
      setTimeout(() => setScanSuccess(null), 3000);
    }
  }, [isRegisterConfirmed, toast, refetchIsRegistered]);

  useEffect(() => {
    if (isAccessConfirmed) {
      setScanSuccess(true);
      refetchAttemptCount();
      toast({
        title: "Access Verification Complete",
        description: "Your biometric has been verified.",
      });
      setTimeout(() => setScanSuccess(null), 3000);
    }
  }, [isAccessConfirmed, toast, refetchAttemptCount]);

  const handleScanComplete = () => {
    setIsScanning(false);
  };

  const handleRegister = () => {
    if (!address) {
      toast({
        title: "Wallet Not Connected",
        description: "Please connect your wallet first.",
        variant: "destructive",
      });
      return;
    }

    setIsScanning(true);
    setScanSuccess(null);

    // Generate biometric data
    setTimeout(() => {
      const bioData = generateBiometricData();
      setCurrentBiometric(bioData);

      // Store template locally
      storeBiometricTemplate(address, bioData);

      // Register on-chain
      registerBiometric({
        address: MOCK_CONTRACT_ADDRESS,
        abi: MOCK_CONTRACT_ABI,
        functionName: "registerBiometric",
        args: [bioData.feature1, bioData.feature2, bioData.feature3, bioData.feature4],
      });
    }, 3000);
  };

  const handleVerify = () => {
    if (!address) {
      toast({
        title: "Wallet Not Connected",
        description: "Please connect your wallet first.",
        variant: "destructive",
      });
      return;
    }

    if (!isRegistered) {
      toast({
        title: "Not Registered",
        description: "Please register your biometric template first.",
        variant: "destructive",
      });
      return;
    }

    setIsScanning(true);
    setScanSuccess(null);

    // Retrieve stored template and add noise
    setTimeout(() => {
      const storedTemplate = retrieveBiometricTemplate(address);
      if (!storedTemplate) {
        toast({
          title: "Template Not Found",
          description: "Please register your biometric template first.",
          variant: "destructive",
        });
        setIsScanning(false);
        return;
      }

      // Add small noise to simulate real biometric variations
      const noisyData = addNoiseToBiometric(storedTemplate, 5);

      // Request access
      requestAccess({
        address: MOCK_CONTRACT_ADDRESS,
        abi: MOCK_CONTRACT_ABI,
        functionName: "requestAccess",
        args: [noisyData.feature1, noisyData.feature2, noisyData.feature3, noisyData.feature4],
      });
    }, 3000);
  };

  if (!isConnected) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center justify-center min-h-[400px] text-center"
      >
        <Key className="w-16 h-16 text-muted-foreground mb-4" />
        <h2 className="text-2xl font-bold mb-2">Connect Your Wallet</h2>
        <p className="text-muted-foreground max-w-md">
          Please connect your wallet to access the biometric authentication system.
        </p>
      </motion.div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {/* Control Panel */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card className="h-full">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5" />
              Control Panel
            </CardTitle>
            <CardDescription>
              Register or verify your biometric identity
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Status */}
            <div className="p-4 rounded-lg bg-secondary/50 border">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Registration Status</span>
                {isRegistered ? (
                  <CheckCircle className="w-5 h-5 text-green-500" />
                ) : (
                  <XCircle className="w-5 h-5 text-muted-foreground" />
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                {isRegistered
                  ? "Biometric template registered"
                  : "Not registered yet"}
              </p>
            </div>

            {/* Mode Selection */}
            <div className="grid grid-cols-2 gap-2 p-1 bg-secondary rounded-lg">
              <Button
                variant={mode === "register" ? "default" : "ghost"}
                size="sm"
                onClick={() => setMode("register")}
                disabled={!!isRegistered}
                className="transition-all"
              >
                <UserPlus className="w-4 h-4 mr-2" />
                Register
              </Button>
              <Button
                variant={mode === "verify" ? "default" : "ghost"}
                size="sm"
                onClick={() => setMode("verify")}
                disabled={!isRegistered}
                className="transition-all"
              >
                <Fingerprint className="w-4 h-4 mr-2" />
                Verify
              </Button>
            </div>

            {/* Action Button */}
            <AnimatePresence mode="wait">
              {mode === "register" ? (
                <motion.div
                  key="register"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-4"
                >
                  <p className="text-sm text-muted-foreground">
                    Register your biometric template on-chain. Your data will be
                    encrypted using FHE (simulated on Sepolia).
                  </p>
                  <Button
                    onClick={handleRegister}
                    disabled={isScanning || isRegisterPending || isRegisterConfirming || !!isRegistered}
                    className="w-full"
                    size="lg"
                  >
                    {isRegisterPending || isRegisterConfirming ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        {isRegisterConfirming ? "Confirming..." : "Registering..."}
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-4 h-4 mr-2" />
                        Register Biometric
                      </>
                    )}
                  </Button>
                </motion.div>
              ) : (
                <motion.div
                  key="verify"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-4"
                >
                  <p className="text-sm text-muted-foreground">
                    Verify your identity using encrypted biometric matching on-chain.
                  </p>
                  <Button
                    onClick={handleVerify}
                    disabled={isScanning || isAccessPending || isAccessConfirming}
                    className="w-full"
                    size="lg"
                  >
                    {isAccessPending || isAccessConfirming ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        {isAccessConfirming ? "Confirming..." : "Verifying..."}
                      </>
                    ) : (
                      <>
                        <Fingerprint className="w-4 h-4 mr-2" />
                        Verify Access
                      </>
                    )}
                  </Button>

                  {typeof attemptCount === "bigint" && attemptCount > 0n && (
                    <div className="text-center text-sm text-muted-foreground">
                      Total verification attempts: {attemptCount.toString()}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>
      </motion.div>

      {/* Scanner */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.2 }}
      >
        <BiometricScanner
          isScanning={isScanning}
          scanSuccess={scanSuccess}
          onScanComplete={handleScanComplete}
        />
      </motion.div>
    </div>
  );
}


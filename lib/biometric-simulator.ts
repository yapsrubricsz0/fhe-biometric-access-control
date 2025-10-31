/**
 * Biometric Simulator
 * Simulates biometric data capture for demonstration purposes
 */

export interface BiometricData {
  feature1: bigint;
  feature2: bigint;
  feature3: bigint;
  feature4: bigint;
}

/**
 * Generate simulated biometric features based on canvas fingerprint
 * In a real application, this would capture actual biometric data
 */
export function generateBiometricData(): BiometricData {
  // Simulate biometric features with random but consistent values
  const baseValue = Math.floor(Math.random() * 10000) + 1000;
  
  return {
    feature1: BigInt(baseValue),
    feature2: BigInt(baseValue + Math.floor(Math.random() * 1000)),
    feature3: BigInt(baseValue + Math.floor(Math.random() * 1000)),
    feature4: BigInt(baseValue + Math.floor(Math.random() * 1000)),
  };
}

/**
 * Add noise to biometric data to simulate real-world variations
 */
export function addNoiseToBiometric(
  original: BiometricData,
  noiseLevel: number = 5
): BiometricData {
  const noise = () => BigInt(Math.floor(Math.random() * noiseLevel * 2) - noiseLevel);

  return {
    feature1: original.feature1 + noise(),
    feature2: original.feature2 + noise(),
    feature3: original.feature3 + noise(),
    feature4: original.feature4 + noise(),
  };
}

/**
 * Store biometric template in local storage (simulated secure storage)
 */
export function storeBiometricTemplate(
  address: string,
  data: BiometricData
): void {
  if (typeof window !== "undefined") {
    localStorage.setItem(
      `biometric_template_${address}`,
      JSON.stringify({
        feature1: data.feature1.toString(),
        feature2: data.feature2.toString(),
        feature3: data.feature3.toString(),
        feature4: data.feature4.toString(),
      })
    );
  }
}

/**
 * Retrieve biometric template from local storage
 */
export function retrieveBiometricTemplate(
  address: string
): BiometricData | null {
  if (typeof window === "undefined") return null;

  const stored = localStorage.getItem(`biometric_template_${address}`);
  if (!stored) return null;

  try {
    const parsed = JSON.parse(stored);
    return {
      feature1: BigInt(parsed.feature1),
      feature2: BigInt(parsed.feature2),
      feature3: BigInt(parsed.feature3),
      feature4: BigInt(parsed.feature4),
    };
  } catch {
    return null;
  }
}

/**
 * Generate fingerprint pattern for visualization
 */
export function generateFingerprintPattern(): string {
  const canvas = document.createElement("canvas");
  canvas.width = 200;
  canvas.height = 200;
  const ctx = canvas.getContext("2d");

  if (!ctx) return "";

  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, 200, 200);

  // Draw fingerprint-like lines
  ctx.strokeStyle = "#667eea";
  ctx.lineWidth = 2;

  const centerX = 100;
  const centerY = 100;

  for (let i = 0; i < 15; i++) {
    ctx.beginPath();
    const radius = 20 + i * 8;
    const offset = Math.random() * Math.PI * 0.2;

    for (let angle = 0; angle < Math.PI * 2; angle += 0.1) {
      const noise = Math.sin(angle * 5) * 3;
      const x = centerX + (radius + noise) * Math.cos(angle + offset);
      const y = centerY + (radius + noise) * Math.sin(angle + offset);

      if (angle === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.closePath();
    ctx.stroke();
  }

  return canvas.toDataURL();
}


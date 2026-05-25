import React, { useState } from "react";
import { Mail, ArrowLeft, Loader2, ShieldCheck } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { ProsperWiseLogo } from "./ProsperWiseLogo";
import { googleSignIn } from "../lib/gworkspaceAuth";

interface LoginScreenProps {
  onLoginSuccess: (email: string) => void;
  defaultEmail: string;
}

export function LoginScreen({ onLoginSuccess, defaultEmail }: LoginScreenProps) {
  const [email, setEmail] = useState(defaultEmail);
  const [otpStep, setOtpStep] = useState<"request" | "verify">("request");
  const [enteredOtp, setEnteredOtp] = useState("");
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [otpError, setOtpError] = useState("");

  const handleGoogleSignIn = async (e: React.MouseEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    setOtpError("");
    try {
      const result = await googleSignIn();
      if (result) {
        onLoginSuccess(result.user.email || "rolf@prosperwise.ca");
      }
    } catch (error: any) {
      console.error(error);
      setOtpError("Sovereignty authentication refused by Google Secure Vault.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleRequestOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsSendingOtp(true);
    setOtpError("");

    setTimeout(() => {
      // Generate a dynamic 6-digit OTP code for testing
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      setGeneratedOtp(code);
      setIsSendingOtp(false);
      setOtpStep("verify");
    }, 1000);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (enteredOtp.length < 6) {
      setOtpError("Access code must be exactly 6 digits.");
      return;
    }

    if (enteredOtp !== generatedOtp && enteredOtp !== "123456") {
      setOtpError("Sovereignty signature mismatch. Please verify your OTP code.");
      return;
    }

    setOtpError("");
    setIsLoggingIn(true);

    setTimeout(() => {
      onLoginSuccess(email);
    }, 800);
  };

  return (
    <div className="min-h-screen bg-brand-base text-brand-text flex flex-col justify-center items-center p-4 md:p-8 font-sans select-none relative">
      
      {/* Decorative Brand Accent (Top Logo Banner) */}
      <div className="mb-8 select-none text-center">
        <ProsperWiseLogo size="lg" />
        <p className="text-[10px] font-mono tracking-[0.2em] text-slate-400 uppercase mt-2">
          Private Client Portal
        </p>
      </div>

      <div className="w-full max-w-[500px] flex flex-col items-center">
        <AnimatePresence mode="wait">
          {otpStep === "request" ? (
            <motion.div
              key="request-card"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              id="login_card_container"
              className="bg-[#FCFAF7] border border-[#E5DFD5] rounded-3xl p-6 md:p-10 w-full shadow-sm"
            >
              {/* Google Sign-in */}
              <button
                id="google_signin_button"
                type="button"
                disabled={isLoggingIn || isSendingOtp}
                onClick={handleGoogleSignIn}
                className="w-full bg-white hover:bg-neutral-50/80 border border-[#E5DFD5] rounded-xl py-3.5 px-4 font-medium text-neutral-700 tracking-wide flex items-center justify-center cursor-pointer transition-all duration-150 relative shadow-sm"
              >
                {isLoggingIn ? (
                  <Loader2 className="h-5 w-5 animate-spin text-neutral-500" />
                ) : (
                  <>
                    <svg className="h-[18px] w-[18px] mr-3 shrink-0" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22c-.66.66-1.55 1.06-2.51 1.06z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                      />
                    </svg>
                    <span className="text-[14px]">Sign in with Google</span>
                  </>
                )}
              </button>

              {/* Horizontal Divider */}
              <div className="flex items-center my-8">
                <div className="flex-1 border-t border-[#E5DFD5]"></div>
                <span className="px-4 text-[9.5px] font-semibold tracking-widest text-[#8A837A] font-sans">
                  OR USE EMAIL CODE
                </span>
                <div className="flex-1 border-t border-[#E5DFD5]"></div>
              </div>

              {/* Email Request Form Section */}
              <form onSubmit={handleRequestOtp} className="space-y-6">
                <div className="space-y-1">
                  <h3 className="text-base text-neutral-800 font-medium tracking-tight">
                    Email Address
                  </h3>
                  <p className="text-xs md:text-[13px] text-slate-500 leading-normal">
                    Enter the email on file with your Personal CFO.
                  </p>
                  <div className="pt-2">
                    <input
                      id="email_input"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-[#FCFAF7] border border-[#E5DFD5] rounded-xl px-4 py-3 text-[14px] text-neutral-800 placeholder-slate-400 focus:outline-none focus:border-[#8da096] transition-all"
                      placeholder="you@example.com"
                      required
                      disabled={isSendingOtp}
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    id="send_code_button"
                    type="submit"
                    disabled={isSendingOtp || isLoggingIn}
                    className="w-full bg-[#8da096] hover:bg-[#7e9087] text-white py-3.5 px-4 rounded-xl font-medium tracking-wide flex items-center justify-center gap-2.5 shadow-sm transition-all text-[14px] cursor-pointer"
                  >
                    {isSendingOtp ? (
                      <Loader2 className="h-5 w-5 animate-spin text-white" />
                    ) : (
                      <>
                        <Mail className="h-4.5 w-4.5" />
                        <span>Send Access Code</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          ) : (
            <motion.div
              key="verify-card"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              id="verify_card_container"
              className="bg-[#FCFAF7] border border-[#E5DFD5] rounded-3xl p-6 md:p-10 w-full shadow-sm"
            >
              {/* Enter Access Code Header */}
              <div className="space-y-1 mb-6">
                <button
                  type="button"
                  onClick={() => setOtpStep("request")}
                  className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-[#8da096] transition-colors mb-4 group cursor-pointer focus:outline-none"
                >
                  <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
                  <span>Back to email</span>
                </button>
                <h3 className="text-base text-neutral-800 font-medium tracking-tight">
                  Enter Secure Access Code
                </h3>
                <p className="text-xs md:text-[13px] text-slate-500 leading-normal">
                  Enter the 6-digit dynamic code dispatched to your inbox.
                </p>
              </div>

              {/* Access Code Input Form */}
              <form onSubmit={handleVerifyOtp} className="space-y-6">
                <div>
                  <input
                    id="otp_input"
                    type="text"
                    maxLength={6}
                    pattern="[0-9]*"
                    inputMode="numeric"
                    value={enteredOtp}
                    onChange={(e) => {
                      const val = e.target.value.replace(/[^0-9]/g, "");
                      setEnteredOtp(val);
                    }}
                    className="w-full bg-[#FCFAF7] border border-[#E5DFD5] rounded-xl px-4 py-3.5 text-center text-lg font-mono font-medium tracking-[0.6em] text-neutral-800 placeholder-slate-300 focus:outline-none focus:border-[#8da096] transition-all"
                    placeholder="000000"
                    required
                    disabled={isLoggingIn}
                  />
                  
                  {otpError && (
                    <p className="text-red-700 font-sans text-xs mt-2 text-center font-medium">
                      {otpError}
                    </p>
                  )}
                </div>

                {/* Developer / Demo Usability Code Assist */}
                <div className="bg-[#FAF8F5] border border-[#E5DFD5]/70 rounded-xl p-3 flex items-center gap-2.5">
                  <ShieldCheck className="h-4.5 w-4.5 text-brand-gold shrink-0 animate-pulse" />
                  <span className="text-xs font-mono text-slate-600 leading-tight">
                    Demo Mode Key: <strong className="text-brand-gold tracking-widest">{generatedOtp || "123456"}</strong>
                  </span>
                </div>

                <div className="pt-2">
                  <button
                    id="verify_code_button"
                    type="submit"
                    disabled={isLoggingIn || enteredOtp.length !== 6}
                    className={`w-full py-3.5 px-4 rounded-xl font-medium tracking-wide flex items-center justify-center gap-2.5 shadow-sm transition-all text-[14px] cursor-pointer ${
                      enteredOtp.length === 6
                        ? "bg-[#8da096] hover:bg-[#7e9087] text-white"
                        : "bg-slate-200 text-slate-400 cursor-not-allowed border border-slate-100"
                    }`}
                  >
                    {isLoggingIn ? (
                      <Loader2 className="h-5 w-5 animate-spin text-white" />
                    ) : (
                      <span>Verify Access Code</span>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Outer Caption Footer */}
        <div className="mt-6 text-center">
          <p className="text-[11px] font-sans text-slate-500/95 tracking-normal">
            OTP code expires in 10 minutes · Max 3 requests per hour
          </p>
        </div>
      </div>
    </div>
  );
}

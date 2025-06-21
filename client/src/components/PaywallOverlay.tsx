import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Crown, Check } from "lucide-react";
import { Link } from "wouter";

interface PaywallOverlayProps {
  isVisible: boolean;
  title: string;
  description: string;
  features: string[];
  icon?: React.ReactNode;
}

export default function PaywallOverlay({ 
  isVisible, 
  title, 
  description, 
  features,
  icon = <Crown className="w-8 h-8 text-white" />
}: PaywallOverlayProps) {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm rounded-2xl z-10"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{ type: "spring", duration: 0.3 }}
          >
            <Card className="glass-card max-w-md mx-4">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 premium-gradient rounded-full flex items-center justify-center mx-auto mb-4 premium-glow">
                  {icon}
                </div>
                
                <h3 className="text-2xl font-bold mb-4">{title}</h3>
                <p className="text-muted-foreground mb-6">{description}</p>
                
                <div className="space-y-3 mb-6 text-left">
                  {features.map((feature, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-center space-x-3"
                    >
                      <Check className="w-5 h-5 text-green-400 flex-shrink-0" />
                      <span className="text-sm">{feature}</span>
                    </motion.div>
                  ))}
                </div>
                
                <Link href="/subscribe">
                  <Button className="w-full premium-gradient premium-glow py-3 text-lg font-bold hover:scale-105 transition-transform">
                    Upgrade to Premium - $9.99/mo
                  </Button>
                </Link>
                
                <p className="text-xs text-muted-foreground mt-3">
                  7-day free trial • Cancel anytime
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

"use client";

import { Drawer } from "@heroui/react";
import { useState } from "react";
import { Stepper } from "@/components/stepper";
import type { Player, UserProfile } from "@/lib/type";
import { PlayerForm } from "./player-form";
import { RuleForm } from "./rule-form";
import type { RuleOutput, RulePayload } from "./rule-form/schema";

const steps = [{ title: "ルール設定" }, { title: "プレイヤー選択" }];

export function CreateMatchDrawer({
  isOpen,
  onOpenChange,
  userProfile,
  friends,
}: {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  userProfile: UserProfile;
  friends: Player[];
}) {
  const [currentStep, setCurrentStep] = useState(0);
  const [rule, setRule] = useState<{ payload: RulePayload; value: RuleOutput } | null>(null);

  function handleOpenChange(open: boolean) {
    onOpenChange(open);
    if (!open) {
      setCurrentStep(0);
      setRule(null);
    }
  }

  function handleRuleSubmit(submitted: { payload: RulePayload; value: RuleOutput }) {
    setRule(submitted);
    setCurrentStep(1);
  }

  return (
    <Drawer.Backdrop isOpen={isOpen} onOpenChange={handleOpenChange}>
      <Drawer.Content>
        <Drawer.Dialog className="h-[85dvh]" aria-label="ゲーム作成">
          <Stepper steps={steps} currentStep={currentStep} className="mb-2" />
          <div className={currentStep === 0 ? "contents" : "hidden"}>
            <RuleForm onSubmit={handleRuleSubmit} />
          </div>
          <div className={currentStep === 1 ? "contents" : "hidden"}>
            {rule && (
              <PlayerForm
                rulePayload={rule.payload}
                playersCount={rule.value.playersCount}
                userProfile={userProfile}
                friends={friends}
                onBack={() => setCurrentStep(0)}
              />
            )}
          </div>
        </Drawer.Dialog>
      </Drawer.Content>
    </Drawer.Backdrop>
  );
}

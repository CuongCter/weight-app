import { create } from 'zustand';

import type { ProfileInput } from '@/domain/calculations';

/** Bản nháp trong lúc người dùng đi qua các bước onboarding. */
export type OnboardingDraft = Partial<ProfileInput>;

const DEFAULT_DRAFT: OnboardingDraft = {
  ratePerWeek: 0.5,
  sessionsPerWeek: 3,
  mealsPerDay: 3,
  dietNotes: '',
};

interface OnboardingState {
  draft: OnboardingDraft;
  update: (patch: OnboardingDraft) => void;
  clear: () => void;
}

export const useOnboardingStore = create<OnboardingState>((set) => ({
  draft: DEFAULT_DRAFT,
  update: (patch) => set((s) => ({ draft: { ...s.draft, ...patch } })),
  clear: () => set({ draft: DEFAULT_DRAFT }),
}));

/** Kiểm tra bản nháp đã đủ để tính toán chưa. */
export function isCompleteDraft(d: OnboardingDraft): d is ProfileInput {
  return (
    d.sex !== undefined &&
    d.birthYear !== undefined &&
    d.heightCm !== undefined &&
    d.weightKg !== undefined &&
    d.targetKg !== undefined &&
    d.goal !== undefined &&
    d.ratePerWeek !== undefined &&
    d.activityLevel !== undefined &&
    d.experience !== undefined &&
    d.sessionsPerWeek !== undefined &&
    d.location !== undefined &&
    d.mealsPerDay !== undefined &&
    d.dietNotes !== undefined
  );
}

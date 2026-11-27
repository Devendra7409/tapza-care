import { ApiError, resetMockSettings, setMockSettings } from '@/api/client';
import { postBooking } from '@/api/endpoints';
import { doseKey, useAppStore } from '@/store/useAppStore';

describe('booking endpoint state', () => {
  beforeEach(() => {
    resetMockSettings();
    setMockSettings({ latencyMs: 0 }); // keep tests fast
  });

  it('confirms a fresh slot (201 semantics)', async () => {
    const booking = await postBooking('doc-1', 'slot-fresh-1');
    expect(booking.status).toBe('confirmed');
    expect(booking.slotId).toBe('slot-fresh-1');
    expect(booking.doctorId).toBe('doc-1');
  });

  it('rejects a double-booking of the same slot with 409', async () => {
    await postBooking('doc-1', 'slot-dupe-1');
    await expect(postBooking('doc-1', 'slot-dupe-1')).rejects.toBeInstanceOf(ApiError);
    await expect(postBooking('doc-1', 'slot-dupe-1')).rejects.toMatchObject({
      status: 409,
    });
  });

  it('honours the forced slot-taken knob (409)', async () => {
    setMockSettings({ latencyMs: 0, slotTakenRate: 1 });
    await expect(postBooking('doc-2', 'slot-forced-1')).rejects.toMatchObject({
      status: 409,
    });
  });
});

describe('dose tracking state', () => {
  beforeEach(() => {
    useAppStore.setState({ takenDoses: {} });
  });

  it('toggles a dose as taken and back', () => {
    const key = doseKey('rx-1001', 'med-1', 'morning', '2026-11-27');
    const { toggleDose, isDoseTaken } = useAppStore.getState();

    expect(isDoseTaken(key)).toBe(false);
    toggleDose(key);
    expect(useAppStore.getState().isDoseTaken(key)).toBe(true);
    toggleDose(key);
    expect(useAppStore.getState().isDoseTaken(key)).toBe(false);
  });

  it('keys doses per timing so morning and night are independent', () => {
    const morning = doseKey('rx-1001', 'med-1', 'morning', '2026-11-27');
    const night = doseKey('rx-1001', 'med-1', 'night', '2026-11-27');
    useAppStore.getState().toggleDose(morning);

    const state = useAppStore.getState();
    expect(state.isDoseTaken(morning)).toBe(true);
    expect(state.isDoseTaken(night)).toBe(false);
  });
});

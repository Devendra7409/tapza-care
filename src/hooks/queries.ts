/**
 * React Query hooks over the mock endpoints. Centralised here so screens stay
 * declarative (loading / empty / error come straight off the query state).
 */
import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationResult,
} from '@tanstack/react-query';

import {
  getDoctors,
  getPrescriptions,
  getSlots,
  postBooking,
} from '@/api/endpoints';
import type { Booking, Doctor, Prescription, Slot } from '@/config/types';

export function useDoctors() {
  return useQuery<Doctor[]>({
    queryKey: ['doctors'],
    queryFn: getDoctors,
  });
}

export function useSlots(doctorId: string | undefined, date: string) {
  return useQuery<Slot[]>({
    queryKey: ['slots', doctorId, date],
    queryFn: () => getSlots(doctorId as string, date),
    enabled: Boolean(doctorId),
  });
}

export function usePrescriptions() {
  return useQuery<Prescription[]>({
    queryKey: ['prescriptions'],
    queryFn: getPrescriptions,
  });
}

export interface BookingInput {
  doctorId: string;
  slotId: string;
  date: string;
}

/**
 * Optimistic booking: the slot is flipped to unavailable immediately so the UI
 * feels instant, then reconciled. On a 409 the cache is rolled back so the slot
 * reappears and the sheet can show the error.
 */
export function useBookSlot(): UseMutationResult<Booking, Error, BookingInput> {
  const qc = useQueryClient();

  return useMutation<Booking, Error, BookingInput, { previous?: Slot[] }>({
    mutationFn: ({ doctorId, slotId }) => postBooking(doctorId, slotId),
    onMutate: async ({ doctorId, slotId, date }) => {
      const key = ['slots', doctorId, date];
      await qc.cancelQueries({ queryKey: key });
      const previous = qc.getQueryData<Slot[]>(key);
      qc.setQueryData<Slot[]>(key, (old: Slot[] | undefined) =>
        old?.map((s: Slot) => (s.id === slotId ? { ...s, available: false } : s)),
      );
      return { previous };
    },
    onError: (_err, { doctorId, date }, context) => {
      if (context?.previous) {
        qc.setQueryData(['slots', doctorId, date], context.previous);
      }
    },
    onSettled: (_data, _err, { doctorId, date }) => {
      void qc.invalidateQueries({ queryKey: ['slots', doctorId, date] });
    },
  });
}

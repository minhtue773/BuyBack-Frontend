'use client';

import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { useRouter, useSearchParams } from 'next/navigation';
import { Lock } from 'lucide-react';
import { Option } from '@/types/services';

interface SingleSelectCardsProps {
  options: Option[];
  selectedValue?: string;
}

export function SingleSelectCards({ options = [], selectedValue }: SingleSelectCardsProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentSelect =
    selectedValue?.toString() || searchParams.get('service') || options[0]?.id.toString();

  const handleChange = (val: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('service', val);
    router.push(`?${params.toString()}`, { scroll: false });
  };

  return (
    <RadioGroup value={currentSelect} onValueChange={handleChange}>
      <div className="grid w-full grid-cols-2 gap-4 md:grid-cols-4">
        {options.map((item) => {
          const stringId = item.id.toString();
          const isSelected = currentSelect === stringId;
          return (
            <div key={item.id} className="relative">
              <RadioGroupItem
                value={item.id}
                id={`option-${stringId}`}
                disabled={item.block}
                className="sr-only"
              />

              <Label
                htmlFor={`option-${stringId}`}
                className={`relative flex h-full cursor-pointer flex-col items-center justify-center rounded-md border px-4 py-3.5 text-center font-semibold transition-all ${
                  item.block
                    ? 'cursor-not-allowed border-gray-200 bg-gray-100/50 text-gray-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-600'
                    : isSelected
                      ? 'border-red-500 bg-primary/20 text-primary-foreground shadow-sm'
                      : 'border-gray-200 bg-gray-100/80 text-gray-800 hover:bg-gray-200 active:scale-[0.99] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700'
                }`}
              >
                {item.block && (
                  <div className="absolute inset-0 z-10 rounded-lg backdrop-blur-md" />
                )}

                <div
                  className={`flex flex-col items-center transition-opacity ${item.block ? 'opacity-80' : ''}`}
                >
                  <span>{item.title}</span>
                </div>

                {item.block && (
                  <div className="absolute inset-0 z-20 flex items-center justify-center">
                    <Lock className="h-4 w-4 text-gray-500" />
                  </div>
                )}
              </Label>
            </div>
          );
        })}
      </div>
    </RadioGroup>
  );
}

"use client";

import { ChevronDown, Cpu, Zap } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getModelById, MODELS, type Model } from "@/lib/models";

interface ModelSelectorProps {
  value: string;
  onChange: (modelId: string) => void;
  compact?: boolean;
}

export function ModelSelector({
  value,
  onChange,
  compact = false,
}: ModelSelectorProps) {
  const [open, setOpen] = useState(false);
  const selectedModel = getModelById(value);

  const primetymeaiModels = MODELS.filter((m) => m.provider === "primetymeai");
  const groqModels = MODELS.filter((m) => m.provider === "groq");

  const getProviderIcon = (provider: string) => {
    if (provider === "primetymeai") {
      return <Cpu className="h-4 w-4 text-emerald-500" />;
    }
    return <Zap className="h-4 w-4 text-orange-500" />;
  };

  const getProviderBadge = (provider: string) => {
    if (provider === "primetymeai") {
      return (
        <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-emerald-600 text-xs dark:text-emerald-400">
          PrimetymeAI
        </span>
      );
    }
    return (
      <span className="rounded-full bg-orange-500/10 px-2 py-0.5 text-orange-600 text-xs dark:text-orange-400">
        Groq
      </span>
    );
  };

  const handleSelect = (model: Model) => {
    onChange(model.id);
    setOpen(false);
  };

  if (compact) {
    return (
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm" className="h-8 gap-1.5 px-2">
            {selectedModel && getProviderIcon(selectedModel.provider)}
            <span className="max-w-[100px] truncate text-xs">
              {selectedModel?.name || "Select model"}
            </span>
            <ChevronDown className="h-3 w-3 opacity-50" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="start"
          className="max-h-[400px] w-[280px] overflow-y-auto"
        >
          <DropdownMenuLabel className="flex items-center gap-2">
            <Cpu className="h-4 w-4 text-emerald-500" />
            PrimetymeAI Models
          </DropdownMenuLabel>
          {primetymeaiModels.map((model) => (
            <DropdownMenuItem
              key={model.id}
              onClick={() => handleSelect(model)}
              className="flex flex-col items-start gap-0.5"
            >
              <span className="font-medium">{model.name}</span>
              {model.description && (
                <span className="text-muted-foreground text-xs">
                  {model.description}
                </span>
              )}
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuLabel className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-orange-500" />
            Groq Models (Ultra-Fast)
          </DropdownMenuLabel>
          {groqModels.map((model) => (
            <DropdownMenuItem
              key={model.id}
              onClick={() => handleSelect(model)}
              className="flex flex-col items-start gap-0.5"
            >
              <span className="font-medium">{model.name}</span>
              {model.description && (
                <span className="text-muted-foreground text-xs">
                  {model.description}
                </span>
              )}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          className="w-full justify-between gap-2 bg-white dark:bg-zinc-900"
        >
          <div className="flex items-center gap-2">
            {selectedModel && getProviderIcon(selectedModel.provider)}
            <span>{selectedModel?.name || "Select a model"}</span>
            {selectedModel && getProviderBadge(selectedModel.provider)}
          </div>
          <ChevronDown className="h-4 w-4 opacity-50" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        className="max-h-[500px] w-[var(--radix-dropdown-menu-trigger-width)] overflow-y-auto"
      >
        <DropdownMenuLabel className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
          <Cpu className="h-4 w-4" />
          PrimetymeAI Models
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {primetymeaiModels.map((model) => (
          <DropdownMenuItem
            key={model.id}
            onClick={() => handleSelect(model)}
            className="flex cursor-pointer flex-col items-start gap-1 py-2"
          >
            <div className="flex w-full items-center justify-between">
              <span className="font-medium">{model.name}</span>
              {model.contextWindow && (
                <span className="text-muted-foreground text-xs">
                  {(model.contextWindow / 1000).toFixed(0)}K ctx
                </span>
              )}
            </div>
            {model.description && (
              <span className="text-muted-foreground text-xs">
                {model.description}
              </span>
            )}
          </DropdownMenuItem>
        ))}

        <DropdownMenuSeparator />

        <DropdownMenuLabel className="flex items-center gap-2 text-orange-600 dark:text-orange-400">
          <Zap className="h-4 w-4" />
          Groq Models (Ultra-Fast)
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {groqModels.map((model) => (
          <DropdownMenuItem
            key={model.id}
            onClick={() => handleSelect(model)}
            className="flex cursor-pointer flex-col items-start gap-1 py-2"
          >
            <div className="flex w-full items-center justify-between">
              <span className="font-medium">{model.name}</span>
              {model.contextWindow && (
                <span className="text-muted-foreground text-xs">
                  {(model.contextWindow / 1000).toFixed(0)}K ctx
                </span>
              )}
            </div>
            {model.description && (
              <span className="text-muted-foreground text-xs">
                {model.description}
              </span>
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

type SelectionVisibilityContextValue = {
  selectionByScreen: Record<string, boolean>;
  setSelectionActive: (screen: string, active: boolean) => void;
};

const SelectionVisibilityContext =
  createContext<SelectionVisibilityContextValue | null>(null);

export function FileSelectionVisibilityProvider({
  children,
}: React.PropsWithChildren) {
  const [selectionByScreen, setSelectionByScreen] = useState<
    Record<string, boolean>
  >({});
  const setSelectionActive = useCallback((screen: string, active: boolean) => {
    setSelectionByScreen((current) =>
      (current[screen] ?? false) === active
        ? current
        : { ...current, [screen]: active },
    );
  }, []);
  const value = useMemo(
    () => ({ selectionByScreen, setSelectionActive }),
    [selectionByScreen, setSelectionActive],
  );

  return (
    <SelectionVisibilityContext.Provider value={value}>
      {children}
    </SelectionVisibilityContext.Provider>
  );
}

export function useFileSelectionVisibility() {
  const context = useContext(SelectionVisibilityContext);
  if (!context) {
    throw new Error(
      "useFileSelectionVisibility must be used within its provider.",
    );
  }
  return context;
}

export type BottomSheetProps = {
  children: React.ReactNode;
  snapPoints?: string[];
  onClose?: () => void;
};

export type BottomSheetMethods = {
  expand: () => void;
  close: () => void;
};

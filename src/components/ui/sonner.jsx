import { Toaster as SonnerToaster } from "sonner";

function Toaster(props) {
  return (
    <SonnerToaster
      position="top-right"
      richColors
      closeButton
      {...props}
    />
  );
}

export { Toaster };

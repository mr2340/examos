import { useContext } from 'react';
import { DialogContext } from '../components/ui/DialogProvider';

export const useAlert = () => {
  const context = useContext(DialogContext);
  
  if (!context) {
    throw new Error('useAlert must be used within a DialogProvider');
  }
  
  return context;
};

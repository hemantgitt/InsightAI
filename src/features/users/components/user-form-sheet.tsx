'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { FieldGroup } from '@/components/ui/field';
import { useAppForm } from '@/lib/form';
import { LoadingButton } from '@/components/ui/loading-button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle
} from '@/components/ui/sheet';
import { Icons } from '@/components/icons';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { userMutations, userQueries } from '../api/queries';
import { toast } from 'sonner';
import { userSchema, type UserFormValues } from '../schemas/user';
import { ROLE_OPTIONS } from './users-table/options';

interface AddUserSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function AddUserSheet({ open, onOpenChange }: AddUserSheetProps) {
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    ...userMutations.create(),
    onSuccess: () => {
      toast.success('User invited');
      onOpenChange(false);
      form.reset();
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: userQueries.all() })
  });

  const form = useAppForm({
    // Empty role until the user picks one; the schema rejects it on submit.
    defaultValues: {
      name: '',
      email: '',
      role: ''
    } as unknown as UserFormValues,
    validators: {
      onSubmit: userSchema
    },
    onSubmit: async ({ value }) => {
      // The error is shown in the form below; the sheet stays open so the user can fix it.
      await createMutation.mutateAsync(value).catch(() => undefined);
    }
  });

  const handleOpenChange = (next: boolean) => {
    if (!next) createMutation.reset();
    onOpenChange(next);
  };

  const isPending = createMutation.isPending;

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent className='flex flex-col'>
        <SheetHeader>
          <SheetTitle>Add User</SheetTitle>
          <SheetDescription>
            The person is added with status Invited. Their name, email and role are saved to the
            team list.
          </SheetDescription>
        </SheetHeader>

        <div className='flex-1 overflow-auto'>
          <form
            id='user-form-sheet'
            className='space-y-4 p-4 md:p-4'
            onSubmit={(e) => {
              e.preventDefault();
              form.handleSubmit();
            }}
          >
            <FieldGroup>
              <form.AppField
                name='name'
                children={(field) => (
                  <field.TextField label='Name' required placeholder='John Doe' />
                )}
              />

              <form.AppField
                name='email'
                children={(field) => (
                  <field.TextField
                    label='Email'
                    required
                    type='email'
                    placeholder='john@example.com'
                  />
                )}
              />

              <form.AppField
                name='role'
                children={(field) => (
                  <field.SelectField
                    label='Role'
                    required
                    options={ROLE_OPTIONS}
                    placeholder='Select role'
                  />
                )}
              />
            </FieldGroup>

            {createMutation.error && (
              <p role='alert' className='text-destructive text-sm'>
                {createMutation.error.message}
              </p>
            )}
          </form>
        </div>

        <SheetFooter>
          <Button type='button' variant='outline' onClick={() => handleOpenChange(false)}>
            Cancel
          </Button>
          <LoadingButton loading={isPending} type='submit' form='user-form-sheet'>
            Add User
          </LoadingButton>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

export function UserFormSheetTrigger() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Icons.add className='mr-2 h-4 w-4' /> Add User
      </Button>
      <AddUserSheet open={open} onOpenChange={setOpen} />
    </>
  );
}

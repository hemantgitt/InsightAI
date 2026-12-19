'use client';
import { AlertModal } from '@/components/modal/alert-modal';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { userMutations, userQueries } from '../../api/queries';
import type { Role, Status, User } from '../../api/types';
import { Icons } from '@/components/icons';
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ROLE_OPTIONS, STATUS_OPTIONS } from './options';

interface CellActionProps {
  data: User;
}

export function CellAction({ data }: CellActionProps) {
  const [deleteOpen, setDeleteOpen] = useState(false);
  const queryClient = useQueryClient();

  const updateMutation = useMutation({
    ...userMutations.update(),
    onSuccess: () => toast.success('User updated'),
    onError: (error) => toast.error(error.message || "Couldn't update user. Try again."),
    onSettled: () => queryClient.invalidateQueries({ queryKey: userQueries.all() })
  });

  const deleteMutation = useMutation({
    ...userMutations.delete(),
    onSuccess: () => {
      toast.success('User deleted successfully');
      setDeleteOpen(false);
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to delete user');
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: userQueries.all() })
  });

  return (
    <>
      <AlertModal
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={() => deleteMutation.mutate(data.id)}
        loading={deleteMutation.isPending}
      />
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger render={<Button variant='ghost' className='h-8 w-8 p-0' />}>
          <span className='sr-only'>Open menu</span>
          <Icons.ellipsis className='h-4 w-4' />
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end' className='w-auto min-w-44'>
          <DropdownMenuGroup>
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              <Icons.edit className='mr-2 h-4 w-4' /> Change role
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              {ROLE_OPTIONS.map((option) => (
                <DropdownMenuItem
                  key={option.value}
                  disabled={option.value === data.role || updateMutation.isPending}
                  onClick={() =>
                    updateMutation.mutate({
                      id: data.id,
                      values: { role: option.value as Role }
                    })
                  }
                >
                  {option.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              <Icons.edit className='mr-2 h-4 w-4' /> Change status
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              {STATUS_OPTIONS.map((option) => (
                <DropdownMenuItem
                  key={option.value}
                  disabled={option.value === data.status || updateMutation.isPending}
                  onClick={() =>
                    updateMutation.mutate({
                      id: data.id,
                      values: { status: option.value as Status }
                    })
                  }
                >
                  {option.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => setDeleteOpen(true)}>
            <Icons.trash className='mr-2 h-4 w-4' /> Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}

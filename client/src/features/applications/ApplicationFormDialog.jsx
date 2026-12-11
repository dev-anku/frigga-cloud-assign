import { useId, useRef, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { Button } from '../../components/ui/Button.jsx';
import { Dialog } from '../../components/ui/Dialog.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { Select } from '../../components/ui/Select.jsx';
import { Textarea } from '../../components/ui/Textarea.jsx';
import { createApplication, updateApplication } from '../../api/applications.js';
import {
  applicationFormDefaults,
  applicationFormSchema,
  buildApplicationPayload,
} from '../../lib/applicationSchema.js';
import { applyServerErrors } from '../../lib/formErrors.js';
import { applicationKeys, dashboardKeys } from '../../lib/queryKeys.js';
import { ALL_STATUSES, STATUS_LABELS } from '../../lib/status.js';

export function ApplicationFormDialog({ mode = 'create', application, onClose, onSaved }) {
  const isEdit = mode === 'edit';
  const queryClient = useQueryClient();
  const formId = useId();
  const companyRef = useRef(null);
  const [formError, setFormError] = useState(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(applicationFormSchema),
    defaultValues: applicationFormDefaults(application),
    mode: 'onTouched',
  });

  const createMutation = useMutation({ mutationFn: createApplication });
  const updateMutation = useMutation({
    mutationFn: ({ id, payload }) => updateApplication(id, payload),
  });
  const saving = createMutation.isPending || updateMutation.isPending;

  const companyField = register('company');

  const onSubmit = async (values) => {
    setFormError(null);

    try {
      const payload = buildApplicationPayload(values, { includeStatus: !isEdit });
      const saved = isEdit
        ? await updateMutation.mutateAsync({ id: application._id, payload })
        : await createMutation.mutateAsync(payload);

      toast.success(isEdit ? 'Changes saved' : 'Application added');
      queryClient.setQueryData(applicationKeys.detail(saved._id), saved);
      queryClient.invalidateQueries({ queryKey: applicationKeys.lists() });
      queryClient.invalidateQueries({ queryKey: dashboardKeys.all });
      onSaved?.(saved);
    } catch (error) {
      applyServerErrors(error, setError, setFormError);
    }
  };

  return (
    <Dialog
      open
      onClose={onClose}
      title={isEdit ? 'Edit application' : 'Add application'}
      description={
        isEdit
          ? 'Update the details for this application.'
          : 'Only company, role, and status are required.'
      }
      size="lg"
      initialFocusRef={companyRef}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" form={formId} loading={saving}>
            {isEdit ? 'Save changes' : 'Add application'}
          </Button>
        </>
      }
    >
      <form
        id={formId}
        className="flex flex-col gap-5"
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        {formError && (
          <p
            role="alert"
            className="rounded-control border border-danger/30 bg-danger/10 px-3 py-2 text-meta text-danger"
          >
            {formError}
          </p>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Company"
            placeholder="e.g. Razorpay"
            error={errors.company?.message}
            {...companyField}
            ref={(element) => {
              companyField.ref(element);
              companyRef.current = element;
            }}
          />
          <Input
            label="Role"
            placeholder="e.g. Frontend Intern"
            error={errors.role?.message}
            {...register('role')}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {isEdit ? (
            <input type="hidden" {...register('status')} />
          ) : (
            <Select label="Status" error={errors.status?.message} {...register('status')}>
              {ALL_STATUSES.map((value) => (
                <option key={value} value={value}>
                  {STATUS_LABELS[value]}
                </option>
              ))}
            </Select>
          )}
          <Input
            label="Applied date"
            type="date"
            error={errors.appliedDate?.message}
            {...register('appliedDate')}
          />
        </div>

        <details className="rounded-control border border-line">
          <summary className="cursor-pointer select-none px-3 py-2 text-label text-ink">
            More details
          </summary>
          <div className="grid gap-4 border-t border-line p-3 sm:grid-cols-2">
            <Input
              label="Location"
              placeholder="e.g. Remote"
              error={errors.location?.message}
              {...register('location')}
            />
            <Input
              label="Job link"
              type="url"
              placeholder="https://…"
              error={errors.jobLink?.message}
              {...register('jobLink')}
            />
            <Input
              label="Salary minimum"
              type="number"
              min="0"
              inputMode="numeric"
              error={errors.salaryMin?.message}
              {...register('salaryMin')}
            />
            <Input
              label="Salary maximum"
              type="number"
              min="0"
              inputMode="numeric"
              error={errors.salaryMax?.message}
              {...register('salaryMax')}
            />
            <Input
              label="Follow-up date"
              type="date"
              error={errors.followUpDate?.message}
              {...register('followUpDate')}
            />
            <div className="sm:col-span-2">
              <Textarea
                label="Notes"
                rows={5}
                placeholder="Recruiter names, interview prep, anything useful…"
                error={errors.notes?.message}
                {...register('notes')}
              />
            </div>
          </div>
        </details>
      </form>
    </Dialog>
  );
}

'use client';
// Digital version of the "Application Form for Taxpayer Registration (Individual and Proprietorship)" PDF.
// Same parts and fields as the paper form, plus: NIC decoding (date of birth + gender), automatic name with initials,
// province-to-district lists, conditional spouse / business parts, a session draft, and a review step that sends
// the whole application as one WhatsApp message. Visual language: apple.com forms (white cards on #F5F5F7,
// segmented controls, consistent 48px controls).
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { useForm, useFieldArray, type FieldErrors, type UseFormRegister } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { itrSchema, type ItrInput, type ItrOutput } from '@/lib/itr-schema';
import {
  SALUTATIONS, GENDERS, LANGUAGES, ALERT_MODES, INCOME_SOURCES, CIVIL_STATUSES, MAX_CHILDREN, PROVINCES,
  parseNic, toInitials, makeReference, buildItrMessage, formatDate, type ItrData,
} from '@/lib/itr-application';
import { company } from '@/content/site';

const DRAFT_KEY = 'itr-application-draft-v1';
const PARTS = [
  { id: 'a', title: 'About you', sub: 'As shown on your National Identity Card.' },
  { id: 'b', title: 'Permanent address', sub: 'Where the Inland Revenue Department can reach you by post.' },
  { id: 'c', title: 'Contact details', sub: 'Your TIN and portal login are sent to these.' },
  { id: 'd', title: 'Bank information', sub: 'Optional. Used for tax refunds.' },
  { id: 'e', title: 'Family', sub: 'Your civil status and spouse details.' },
  { id: 'f', title: 'Children', sub: 'Optional. Add each child.' },
  { id: 'g', title: 'Your business', sub: 'Required because you earn business income.' },
  { id: 'h', title: 'Declaration', sub: 'Confirm and sign your application.' },
] as const;

const EMPTY_CHILD = { name: '', nic: '', dob: '', gender: '' };
const DEFAULTS: Partial<ItrInput> = {
  nic: '', nameWithInitials: '', fullName: '', dob: '', countryOfBirth: 'Sri Lanka', occupation: '', incomeSources: [],
  premisesNo: '', address: '', postalCode: '', province: '', district: '', dsDivision: '', gnDivision: '',
  mobile: '', whatsapp: '', home: '', email: '', bankName: '', accountNumber: '',
  spouseName: '', spouseNic: '', spouseTin: '', children: [],
  businessName: '', businessRegNo: '', businessActivity: '', businessStartDate: '', businessSameAddress: false,
  businessPremisesNo: '', businessAddress: '', authName: '', authDesignation: 'Applicant', authDate: '', signature: '', website: '',
};

const filled = (v: unknown) => (Array.isArray(v) ? v.length > 0 : v === true || (typeof v === 'string' && v.trim() !== ''));
const errAt = (errors: FieldErrors<ItrInput>, path: string): string | undefined => {
  let node: unknown = errors;
  for (const k of path.split('.')) node = (node as Record<string, unknown> | undefined)?.[k];
  return (node as { message?: string } | undefined)?.message;
};

export default function ItrApplicationForm() {
  const form = useForm<ItrInput, unknown, ItrOutput>({
    resolver: zodResolver(itrSchema),
    mode: 'onTouched',
    defaultValues: DEFAULTS,
    shouldFocusError: false, // RHF cannot focus radio/checkbox groups; onInvalid focuses the first error in page order
  });
  const { register, handleSubmit, watch, setValue, getValues, getFieldState, reset, control, formState: { errors, submitCount } } = form;
  const kids = useFieldArray({ control, name: 'children' });
  const v = watch();

  const [waSame, setWaSame] = useState(false);
  const [preview, setPreview] = useState<{ ref: string; text: string; url: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [nicNote, setNicNote] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  const auto = useRef({ dob: '', gender: '', initials: '', authName: '' });
  const restored = useRef(false);

  // Client-only defaults (kept out of the server HTML so hydration matches): today's date and any saved draft.
  useEffect(() => {
    let draft: Partial<ItrInput> | null = null;
    try { draft = JSON.parse(sessionStorage.getItem(DRAFT_KEY) ?? 'null'); } catch { /* storage blocked */ }
    const today = new Date().toISOString().slice(0, 10);
    reset({ ...DEFAULTS, ...(draft ?? {}), authDate: draft?.authDate || today, declaration: undefined, consent: undefined });
    restored.current = true;
  }, [reset]);

  // Save the draft for this tab only (sessionStorage clears when the tab closes: safer on shared computers).
  useEffect(() => {
    const sub = watch((values) => {
      if (!restored.current) return;
      try {
        const { declaration: _d, consent: _c, website: _w, ...rest } = values as ItrInput;
        sessionStorage.setItem(DRAFT_KEY, JSON.stringify(rest));
      } catch { /* storage blocked */ }
    });
    return () => sub.unsubscribe();
  }, [watch]);

  // NIC -> date of birth + gender. Only overwrite values that we filled in ourselves.
  useEffect(() => {
    const info = parseNic(v.nic ?? '');
    if (!info) { setNicNote(''); return; }
    const opts = { shouldValidate: getFieldState('dob').isTouched, shouldDirty: true };
    if (info.dob && (!getValues('dob') || getValues('dob') === auto.current.dob)) { setValue('dob', info.dob, opts); auto.current.dob = info.dob; }
    if (!getValues('gender') || getValues('gender') === auto.current.gender) { setValue('gender', info.gender as ItrInput['gender'], { shouldDirty: true }); auto.current.gender = info.gender; }
    setNicNote(`Valid ${info.format === 'old' ? 'old' : 'new'}-format NIC. We filled in your ${info.dob ? `date of birth (${formatDate(info.dob)}) and ` : ''}gender.`);
  }, [v.nic, getFieldState, getValues, setValue]);

  // Full name -> name with initials and the declaration name, until the applicant edits those fields.
  useEffect(() => {
    const name = (v.fullName ?? '').trim();
    const initials = toInitials(name);
    if (!getValues('nameWithInitials') || getValues('nameWithInitials') === auto.current.initials) { setValue('nameWithInitials', initials); auto.current.initials = initials; }
    const authName = name.toUpperCase();
    if (!getValues('authName') || getValues('authName') === auto.current.authName) { setValue('authName', authName); auto.current.authName = authName; }
  }, [v.fullName, getValues, setValue]);

  // Province change clears a district that is not in it.
  useEffect(() => {
    const d = getValues('district');
    if (d && v.province && !PROVINCES[v.province]?.includes(d)) setValue('district', '');
  }, [v.province, getValues, setValue]);

  useEffect(() => { if (waSame) setValue('whatsapp', v.mobile ?? '', { shouldValidate: true }); }, [waSame, v.mobile, setValue]);

  const married = v.civilStatus === 'Married';
  const business = (v.incomeSources ?? []).includes('Business');
  const other = (v.incomeSources ?? []).includes('Other');

  // Completion per part: required fields only, so the bar means "ready to send".
  const required: Record<string, string[]> = {
    a: ['nic', 'salutation', 'fullName', 'dob', 'gender', 'language', 'alertMode', 'incomeSources', ...(other ? ['occupation'] : [])],
    b: ['address', 'province', 'district', 'dsDivision', 'gnDivision'],
    c: ['mobile', 'email'],
    d: [],
    e: ['civilStatus', ...(married ? ['spouseName', 'spouseNic'] : [])],
    f: [],
    g: business ? ['businessName', 'businessRegNo', 'businessActivity', 'businessStartDate', ...(v.businessSameAddress ? [] : ['businessAddress'])] : [],
    h: ['authName', 'authDesignation', 'authDate', 'signature', 'declaration', 'consent'],
  };
  const rec = v as unknown as Record<string, unknown>;
  const partDone = (id: string) => required[id].length > 0 && required[id].every((k) => filled(rec[k]));
  const total = Object.values(required).flat();
  const pct = total.length ? Math.round((total.filter((k) => filled(rec[k])).length / total.length) * 100) : 0;
  const errorCount = Object.keys(errors).length;
  const visibleParts = PARTS.filter((p) => p.id !== 'g' || business);
  const stepOf = (id: string) => visibleParts.findIndex((p) => p.id === id) + 1;

  const onValid = (d: ItrOutput) => {
    if (d.website) return;
    const data: ItrData = {
      ...d,
      businessPremisesNo: d.businessSameAddress ? d.premisesNo : d.businessPremisesNo,
      businessAddress: d.businessSameAddress ? d.address : d.businessAddress,
    };
    const ref = makeReference();
    const text = buildItrMessage(data, ref, company.brand);
    setPreview({ ref, text, url: `https://wa.me/${company.whatsapp.number}?text=${encodeURIComponent(text)}` });
    setCopied(false);
    dialog.current?.showModal();
  };

  const onInvalid = () => requestAnimationFrame(() => {
    const first = document.querySelector<HTMLElement>('.af-form [aria-invalid="true"]');
    if (!first) return;
    const target = first.matches('fieldset') ? first.querySelector<HTMLElement>('input') : first;
    first.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    target?.focus({ preventScroll: true });
  });

  const clearAll = () => {
    if (!window.confirm('Clear every field on this form?')) return;
    try { sessionStorage.removeItem(DRAFT_KEY); } catch { /* storage blocked */ }
    auto.current = { dob: '', gender: '', initials: '', authName: '' };
    setWaSame(false);
    reset({ ...DEFAULTS, authDate: new Date().toISOString().slice(0, 10) });
  };

  const copy = async () => {
    if (!preview) return;
    try { await navigator.clipboard.writeText(preview.text); setCopied(true); } catch { setCopied(false); }
  };

  const inputProps = (name: string) => fieldProps({ errors, register }, name);
  const part = (id: string) => ({ id, step: stepOf(id), done: partDone(id) });

  return (
    <Ctx.Provider value={{ errors, register }}>
    <div className="af">
      <style>{CSS}</style>

      {/* Progress: sticky side list on desktop, slim bar on mobile. */}
      <nav className="af-rail no-print" aria-label="Application progress">
        <div className="af-rail-top">
          <span className="af-rail-title">Your application</span>
          <span className="af-pct">{pct}%</span>
        </div>
        <div className="af-meter" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Application completion">
          <span style={{ width: `${pct}%` }} />
        </div>
        <ol className="af-steps">
          {visibleParts.map((p, i) => (
            <li key={p.id}>
              <a href={`#part-${p.id}`} data-done={partDone(p.id) ? '' : undefined}>
                <span className="af-step-dot" aria-hidden="true">{i + 1}</span>
                <span>{p.title}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <form noValidate onSubmit={handleSubmit(onValid, onInvalid)} className="af-form" aria-label="Taxpayer registration application">
        {submitCount > 0 && errorCount > 0 && (
          <div className="af-banner" role="alert">
            <ErrIcon />
            <span>{errorCount === 1 ? 'One field needs' : `${errorCount} fields need`} attention. We moved you to the first one.</span>
          </div>
        )}

        <Part {...part('a')}>
          <Field name="nic" label="NIC number" hint={nicNote || '9 digits + V or X, or 12 digits.'} ok={!!nicNote}>
            <input {...inputProps('nic')} autoComplete="off" maxLength={14} spellCheck={false} placeholder="199012345678" />
          </Field>
          <Choice name="salutation" label="Title" options={SALUTATIONS} />
          <Field name="fullName" label="Full name" wide hint="In English, exactly as on your NIC.">
            <input {...inputProps('fullName')} autoComplete="name" />
          </Field>
          <Field name="nameWithInitials" label="Name with initials" optional hint="Filled in from your full name." />
          <Field name="dob" label="Date of birth">
            <input {...inputProps('dob')} type="date" />
          </Field>
          <Field name="countryOfBirth" label="Country of birth" optional />
          <Choice name="gender" label="Gender" options={GENDERS} />
          <Choice name="language" label="Preferred language" options={LANGUAGES} />
          <Choice name="alertMode" label="IRD alerts by" options={ALERT_MODES} />
          <Choice name="incomeSources" label="Sources of income" options={INCOME_SOURCES} multi wide hint="Select all that apply." />
          <Field name="occupation" label={other ? 'Other source of income' : 'Occupation'} optional={!other} wide
            hint={other ? 'Describe your other source of income.' : undefined} placeholder={other ? '' : 'e.g. Teacher, Shop owner'} />
        </Part>

        <Part {...part('b')}>
          <Field name="premisesNo" label="House / premises no." optional />
          <Field name="postalCode" label="Postal code" optional>
            <input {...inputProps('postalCode')} inputMode="numeric" maxLength={5} autoComplete="postal-code" placeholder="32300" />
          </Field>
          <Field name="address" label="Address" wide>
            <textarea {...inputProps('address')} rows={2} autoComplete="street-address" placeholder="Street, area and city" />
          </Field>
          <Field name="province" label="Province">
            <select {...inputProps('province')}>
              <option value="">Select province</option>
              {Object.keys(PROVINCES).map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </Field>
          <Field name="district" label="District">
            <select {...inputProps('district')} disabled={!v.province}>
              <option value="">{v.province ? 'Select district' : 'Select a province first'}</option>
              {(PROVINCES[v.province ?? ''] ?? []).map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </Field>
          <Field name="dsDivision" label="Divisional Secretariat" />
          <Field name="gnDivision" label="Grama Niladhari Division" placeholder="e.g. 123A Kalmunai North" />
        </Part>

        <Part {...part('c')}>
          <Field name="mobile" label="Mobile">
            <input {...inputProps('mobile')} type="tel" inputMode="tel" autoComplete="tel" placeholder="077 123 4567" />
          </Field>
          <Field name="email" label="Email">
            <input {...inputProps('email')} type="email" autoComplete="email" spellCheck={false} placeholder="name@example.com" />
          </Field>
          <Field name="whatsapp" label="WhatsApp" optional>
            <input {...inputProps('whatsapp')} type="tel" inputMode="tel" readOnly={waSame} placeholder="077 123 4567" />
          </Field>
          <Field name="home" label="Home phone" optional>
            <input {...inputProps('home')} type="tel" inputMode="tel" placeholder="011 234 5678" />
          </Field>
          <Check className="af-wide" checked={waSame} onChange={(e) => setWaSame(e.currentTarget.checked)}>WhatsApp number is the same as mobile</Check>
        </Part>

        <Part {...part('d')}>
          <Field name="bankName" label="Bank" optional placeholder="e.g. Bank of Ceylon" />
          <Field name="accountNumber" label="Account number" optional>
            <input {...inputProps('accountNumber')} inputMode="numeric" autoComplete="off" />
          </Field>
        </Part>

        <Part {...part('e')}>
          <Choice name="civilStatus" label="Civil status" options={CIVIL_STATUSES} />
          {married && (
            <>
              <Field name="spouseName" label="Spouse's full name" wide />
              <Field name="spouseNic" label="Spouse's NIC">
                <input {...inputProps('spouseNic')} autoComplete="off" maxLength={14} spellCheck={false} />
              </Field>
              <Field name="spouseTin" label="Spouse's TIN" optional>
                <input {...inputProps('spouseTin')} inputMode="numeric" maxLength={9} autoComplete="off" />
              </Field>
            </>
          )}
        </Part>

        <Part {...part('f')}>
          {kids.fields.map((row, i) => (
            <div key={row.id} className="af-sub af-wide">
              <div className="af-sub-head">
                <span>Child {i + 1}</span>
                <button type="button" className="af-btn af-btn-sm af-btn-plain" onClick={() => kids.remove(i)} aria-label={`Remove child ${i + 1}`}>Remove</button>
              </div>
              <div className="af-grid">
                <Field name={`children.${i}.name`} label="Full name" wide />
                <Field name={`children.${i}.nic`} label="NIC" optional>
                  <input {...inputProps(`children.${i}.nic`)} maxLength={14} autoComplete="off" spellCheck={false} />
                </Field>
                <Field name={`children.${i}.dob`} label="Date of birth">
                  <input {...inputProps(`children.${i}.dob`)} type="date" />
                </Field>
                <Field name={`children.${i}.gender`} label="Gender">
                  <select {...inputProps(`children.${i}.gender`)}>
                    <option value="">Select</option>
                    {GENDERS.map((g) => <option key={g} value={g}>{g}</option>)}
                  </select>
                </Field>
              </div>
            </div>
          ))}
          {kids.fields.length < MAX_CHILDREN && (
            <div className="af-wide">
              <button type="button" className="af-btn af-btn-secondary" onClick={() => kids.append(EMPTY_CHILD)}>
                <PlusIcon /> Add {kids.fields.length ? 'another' : 'a'} child
              </button>
            </div>
          )}
        </Part>

        {business ? (
          <Part {...part('g')}>
            <Field name="businessName" label="Business name" wide />
            <Field name="businessRegNo" label="Registration no." />
            <Field name="businessStartDate" label="Date of commencement">
              <input {...inputProps('businessStartDate')} type="date" />
            </Field>
            <Field name="businessActivity" label="Principal activity" wide placeholder="e.g. Retail clothing, tailoring, transport" />
            <Check className="af-wide" {...register('businessSameAddress')}>Business address is the same as permanent address</Check>
            {!v.businessSameAddress && (
              <>
                <Field name="businessPremisesNo" label="Premises no." optional />
                <Field name="businessAddress" label="Business address" wide>
                  <textarea {...inputProps('businessAddress')} rows={2} placeholder="Street, area and city" />
                </Field>
              </>
            )}
          </Part>
        ) : (
          <p className="af-note">Have business income? Select <strong>Business</strong> under Sources of income to add business details.</p>
        )}

        <Part {...part('h')}>
          <p className="af-quote af-wide">I do hereby certify that the particulars furnished by me in this application are true and correct.</p>
          <Field name="authName" label="Name" wide />
          <Field name="authDesignation" label="Designation" placeholder="Applicant" />
          <Field name="authDate" label="Date">
            <input {...inputProps('authDate')} type="date" />
          </Field>
          <Field name="signature" label="Signature" wide hint="Type your full name exactly as above. This is your electronic signature.">
            <input {...inputProps('signature')} className="af-in af-sign" autoComplete="off" spellCheck={false} placeholder="Type your full name" />
          </Field>
          <Check className="af-wide" {...register('declaration')}>I confirm the declaration above.</Check>
          <Check className="af-wide" {...register('consent')}>
            I agree that {company.brand} may use these details to register me with the Inland Revenue Department, as set out in the{' '}
            <a className="link" href="/privacy">Privacy Policy</a>.
          </Check>
        </Part>

        <div className="hidden" aria-hidden="true"><input tabIndex={-1} autoComplete="off" {...register('website')} /></div>

        <div className="af-actions no-print">
          <button type="button" className="af-btn af-btn-plain" onClick={clearAll}>Clear form</button>
          <div className="af-actions-main">
            <button type="button" className="af-btn af-btn-secondary" onClick={() => window.print()}>Print</button>
            <button type="submit" className="af-btn af-btn-primary"><WaIcon /> Review and send</button>
          </div>
          <p className="af-actions-note">You review your application before anything is sent. It goes to our tax team on WhatsApp {company.whatsapp.label}.</p>
        </div>
      </form>

      <dialog ref={dialog} className="af-dialog" aria-labelledby="af-dlg-h" onClose={() => setCopied(false)}>
        {preview && (
          <div className="af-dlg-in">
            <div className="af-dlg-head">
              <h3 id="af-dlg-h">Review your application</h3>
              <button type="button" className="af-dlg-x" onClick={() => dialog.current?.close()} aria-label="Close">
                <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M1 1l10 10M11 1L1 11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
              </button>
            </div>
            <p className="af-dlg-sub">Reference <strong>{preview.ref}</strong>. WhatsApp opens with this message ready. Tap send in WhatsApp to submit it.</p>
            <pre className="af-pre" tabIndex={0}>{preview.text}</pre>
            <div className="af-dlg-actions">
              <button type="button" className="af-btn af-btn-plain" onClick={() => dialog.current?.close()}>Back to edit</button>
              <button type="button" className="af-btn af-btn-secondary" onClick={copy}>{copied ? 'Copied' : 'Copy message'}</button>
              <a className="af-btn af-btn-primary" href={preview.url} target="_blank" rel="noopener noreferrer"><WaIcon /> Open WhatsApp</a>
            </div>
          </div>
        )}
      </dialog>
    </div>
    </Ctx.Provider>
  );
}

// ---- Building blocks. Module level so inputs keep their identity (and focus) across renders. ----
type CtxValue = { errors: FieldErrors<ItrInput>; register: UseFormRegister<ItrInput> };
const Ctx = createContext<CtxValue | null>(null);
const useItr = () => useContext(Ctx)!;
const domId = (name: string) => `itr-${name.replace(/\./g, '-')}`;

function fieldProps({ errors, register }: CtxValue, name: string) {
  const msg = errAt(errors, name);
  return {
    id: domId(name),
    className: 'af-in',
    'aria-invalid': msg ? true : undefined,
    'aria-describedby': `${domId(name)}-msg`,
    ...register(name as keyof ItrInput),
  };
}

function Msg({ name, hint, ok }: { name: string; hint?: React.ReactNode; ok?: boolean }) {
  const msg = errAt(useItr().errors, name);
  if (msg) return <p id={`${domId(name)}-msg`} className="af-msg af-msg-err" role="alert"><ErrIcon />{msg}</p>;
  if (hint) return <p id={`${domId(name)}-msg`} className={`af-msg${ok ? ' af-msg-ok' : ''}`}>{ok && <OkIcon />}{hint}</p>;
  return null;
}

function Label({ htmlFor, label, optional }: { htmlFor?: string; label: string; optional?: boolean }) {
  return <label htmlFor={htmlFor} className="af-label">{label}{optional && <span className="af-opt">Optional</span>}</label>;
}

function Field({ name, label, optional, hint, ok, wide, placeholder, children }: {
  name: string; label: string; optional?: boolean; hint?: React.ReactNode; ok?: boolean; wide?: boolean; placeholder?: string; children?: React.ReactNode;
}) {
  const ctx = useItr();
  return (
    <div className={`af-field${wide ? ' af-wide' : ''}`}>
      <Label htmlFor={domId(name)} label={label} optional={optional} />
      {children ?? <input {...fieldProps(ctx, name)} placeholder={placeholder} />}
      <Msg name={name} hint={hint} ok={ok} />
    </div>
  );
}

/** Single choice: segmented control. Multiple choice: checkbox cards. */
function Choice({ name, label, options, multi, wide, hint }: {
  name: keyof ItrInput; label: string; options: readonly string[]; multi?: boolean; wide?: boolean; hint?: string;
}) {
  const { errors, register } = useItr();
  const invalid = !!errors[name];
  return (
    <fieldset className={`af-field${wide ? ' af-wide' : ''}`} aria-invalid={invalid || undefined} aria-describedby={`${domId(name)}-msg`}>
      <legend className="af-label">{label}</legend>
      {multi ? (
        <div className="af-cards">
          {options.map((o) => (
            <label key={o} className="af-card-opt">
              <input type="checkbox" value={o} {...register(name)} />
              <span className="af-box" aria-hidden="true" />
              <span>{o}</span>
            </label>
          ))}
        </div>
      ) : (
        <div className="af-seg" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0,1fr))` }}>
          {options.map((o) => (
            <label key={o} className="af-seg-opt">
              <input type="radio" value={o} {...register(name)} />
              <span>{o.replace(/\.$/, '')}</span>
            </label>
          ))}
        </div>
      )}
      <Msg name={name} hint={hint} />
    </fieldset>
  );
}

function Check({ className, children, name, ...rest }: React.InputHTMLAttributes<HTMLInputElement> & { name?: string }) {
  const { errors } = useItr();
  const msg = name ? errAt(errors, name) : undefined;
  return (
    <div className={className}>
      <label className="af-check">
        <input type="checkbox" name={name} aria-invalid={msg ? true : undefined} {...rest} />
        <span className="af-box" aria-hidden="true" />
        <span>{children}</span>
      </label>
      {name && <Msg name={name} />}
    </div>
  );
}

function Part({ id, step, done, children }: { id: string; step: number; done: boolean; children: React.ReactNode }) {
  const p = PARTS.find((x) => x.id === id)!;
  return (
    <section id={`part-${id}`} className="af-card" aria-labelledby={`part-${id}-h`}>
      <header className="af-card-head">
        <span className="af-num" data-done={done ? '' : undefined} aria-hidden="true">{done ? <OkIcon /> : step}</span>
        <div>
          <h3 id={`part-${id}-h`} className="af-card-title">{p.title}</h3>
          <p className="af-card-sub">{p.sub}</p>
        </div>
      </header>
      <div className="af-grid">{children}</div>
    </section>
  );
}

function ErrIcon() {
  return (
    <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" style={{ flexShrink: 0 }}>
      <circle cx="8" cy="8" r="7.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 4.5v4.25M8 10.75v.75" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function OkIcon() {
  return (
    <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" style={{ flexShrink: 0 }}>
      <path d="M2 6.2l2.6 2.6L10 3.4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function PlusIcon() {
  return <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12"><path d="M6 1v10M1 6h10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>;
}

function WaIcon() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 256 256" fill="currentColor" style={{ flexShrink: 0 }}>
      <path d="M187.58 144.84l-32-16a8 8 0 0 0-8 .5l-14.69 9.8a40.55 40.55 0 0 1-16-16l9.8-14.69a8 8 0 0 0 .5-8l-16-32A8 8 0 0 0 104 64a40 40 0 0 0-40 40 88.1 88.1 0 0 0 88 88 40 40 0 0 0 40-40 8 8 0 0 0-4.42-7.16zM152 176a72.08 72.08 0 0 1-72-72 24 24 0 0 1 19.29-23.54l11.48 23L101 118a8 8 0 0 0-.73 7.51 56.47 56.47 0 0 0 30.15 30.15A8 8 0 0 0 138 155l14.61-9.74 23 11.48A24 24 0 0 1 152 176zM128 24a104 104 0 0 0-91.82 152.88l-11.35 34.05a16 16 0 0 0 20.24 20.24l34.05-11.35A104 104 0 1 0 128 24zm0 192a87.87 87.87 0 0 1-44.06-11.81 8 8 0 0 0-6.54-.67L40 216l12.47-37.4a8 8 0 0 0-.66-6.54A88 88 0 1 1 128 216z"/>
    </svg>
  );
}

// Scoped styles (same pattern as AppleCardsShowcase). One control height (48px), one radius (10px), labels above every control.
// Tokens come from tokens.css: --action, --text, --muted, --border, --error.
const CSS = `
.af { --h:40px; --r:10px; --line:#C7C7CC; --line-hover:#8E8E93; --soft:#F2F2F7; --ok:#137A3F; --err:#C4281C; --blue:var(--action,#0071E3);
  display:grid; gap:24px; grid-template-columns:minmax(0,1fr); color:var(--text,#1D1D1F); font-size:16px; }
@media (min-width:1024px){ .af { grid-template-columns:208px minmax(0,1fr); gap:40px; align-items:start; } }

/* progress */
.af-rail { position:sticky; z-index:5; top:calc(var(--nav-h,52px) + 16px); }
.af-rail-top { display:flex; justify-content:space-between; align-items:baseline; margin-bottom:8px; font-size:13px; }
.af-rail-title { font-weight:600; }
.af-pct { color:var(--muted); font-variant-numeric:tabular-nums; }
.af-meter { height:4px; border-radius:4px; background:#E5E5EA; overflow:hidden; }
.af-meter span { display:block; height:100%; background:var(--blue); transition:width .3s ease; }
.af-steps { list-style:none; margin:16px 0 0; padding:0; display:grid; gap:2px; }
.af-steps a { display:flex; align-items:center; gap:10px; min-height:40px; padding:0 10px; margin:0 -10px; border-radius:8px; color:var(--text); text-decoration:none; font-size:14px; }
.af-steps a:hover { background:rgba(0,0,0,.04); }
.af-step-dot { width:22px; height:22px; flex:none; border-radius:50%; display:grid; place-items:center; font-size:11px; font-weight:600;
  border:1px solid var(--line-hover); color:var(--muted); background:#fff; }
.af-steps a[data-done] .af-step-dot { background:var(--ok); border-color:var(--ok); color:transparent; position:relative; }
.af-steps a[data-done] .af-step-dot::after { content:''; position:absolute; width:8px; height:4px; border:1.8px solid #fff; border-top:0; border-right:0; transform:translateY(-1px) rotate(-45deg); }
@media (max-width:1023px){ .af-rail { position:static; } .af-steps { display:none; } }

/* cards */
.af-form { display:grid; gap:16px; min-width:0; }
.af-card { background:#fff; border-radius:16px; padding:28px; border:1px solid #E5E5EA; scroll-margin-top:calc(var(--nav-h,52px) + 24px); }
@media (max-width:639px){ .af-card { padding:20px; border-radius:14px; } }
.af-card-head { display:flex; gap:14px; align-items:flex-start; padding-bottom:20px; margin-bottom:24px; border-bottom:1px solid #E5E5EA; }
.af-num { width:28px; height:28px; flex:none; border-radius:50%; display:grid; place-items:center; font-size:14px; font-weight:600; background:var(--soft); color:var(--text); }
.af-num[data-done] { background:var(--ok); color:#fff; }
.af-card-title { margin:0; font-size:19px; line-height:1.3; font-weight:600; letter-spacing:-.01em; }
.af-card-sub { margin:2px 0 0; font-size:14px; line-height:1.43; color:var(--muted); }
.af-grid { display:grid; gap:20px 16px; grid-template-columns:minmax(0,1fr); align-items:start; }
@media (min-width:640px){ .af-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } }
.af-wide { grid-column:1/-1; }
.af-field { min-width:0; margin:0; padding:0; border:0; }

/* labels, inputs, messages */
.af-label { display:flex; align-items:baseline; justify-content:space-between; gap:8px; padding:0; margin:0 0 6px; font-size:14px; line-height:20px; font-weight:600; color:var(--text); }
.af-opt { font-weight:400; font-size:13px; color:var(--muted); }
.af-in { display:block; width:100%; box-sizing:border-box; height:var(--h); padding:0 12px; margin:0; font:inherit; font-size:15px; line-height:1.25; color:var(--text);
  background:#fff; border:1px solid var(--line); border-radius:var(--r); outline:none; appearance:none; -webkit-appearance:none;
  transition:border-color .15s, box-shadow .15s; }
.af-in::placeholder { color:#8E8E93; opacity:1; }
.af-in:hover { border-color:var(--line-hover); }
.af-in:focus { border-color:var(--blue); box-shadow:0 0 0 3px color-mix(in srgb,var(--blue) 22%,transparent); }
.af-in[aria-invalid="true"] { border-color:var(--err); }
.af-in[aria-invalid="true"]:focus { box-shadow:0 0 0 3px color-mix(in srgb,var(--err) 18%,transparent); }
.af-in[readonly],.af-in:disabled { background:#F9F9FB; color:var(--muted); border-color:#E5E5EA; cursor:not-allowed; }
textarea.af-in { height:auto; min-height:72px; padding:10px 14px; resize:vertical; line-height:1.45; }
select.af-in { padding-right:40px; cursor:pointer;
  background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1.5l5 5 5-5' fill='none' stroke='%236E6E73' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") no-repeat right 14px center; }
select.af-in:has(option[value=""]:checked) { color:#8E8E93; }
select.af-in:disabled { background-color:#F9F9FB; }
input[type="date"].af-in { padding-right:10px; }
input[type="date"].af-in::-webkit-calendar-picker-indicator { opacity:.6; cursor:pointer; }
.af-sign { font-family:'Snell Roundhand','Segoe Script','Brush Script MT',cursive; font-size:22px; }
.af-sign::placeholder { font-family:var(--font,system-ui); font-size:16px; }
.af-msg { display:flex; gap:6px; align-items:flex-start; margin:6px 0 0; font-size:13px; line-height:18px; color:var(--muted); }
.af-msg svg { margin-top:3px; }
.af-msg-err { color:var(--err); }
.af-msg-ok { color:var(--ok); }

/* segmented control (single choice) */
.af-seg { display:grid; gap:2px; padding:2px; height:var(--h); box-sizing:border-box; border-radius:var(--r); background:var(--soft); border:1px solid #E5E5EA; }
.af-seg-opt { position:relative; display:flex; align-items:center; justify-content:center; min-width:0; border-radius:8px; font-size:15px; color:var(--text); cursor:pointer;
  transition:background .15s, box-shadow .15s; white-space:nowrap; }
.af-seg-opt span { overflow:hidden; text-overflow:ellipsis; padding:0 4px; }
.af-seg-opt input { position:absolute; inset:0; margin:0; opacity:0; cursor:pointer; }
.af-seg-opt:hover { background:rgba(0,0,0,.04); }
.af-seg-opt:has(input:checked) { background:#fff; font-weight:600; box-shadow:0 1px 3px rgba(0,0,0,.12),0 0 0 .5px rgba(0,0,0,.06); }
.af-seg-opt:has(input:focus-visible) { outline:2px solid var(--blue); outline-offset:-2px; }
fieldset[aria-invalid="true"] .af-seg { border-color:var(--err); }

/* checkbox cards (multiple choice) */
.af-cards { display:grid; gap:8px; grid-template-columns:repeat(auto-fill,minmax(168px,1fr)); }
.af-card-opt { position:relative; display:flex; align-items:center; gap:10px; height:var(--h); padding:0 14px; box-sizing:border-box; border:1px solid var(--line);
  border-radius:var(--r); background:#fff; font-size:15px; cursor:pointer; transition:border-color .15s, background .15s; }
.af-card-opt:hover { border-color:var(--line-hover); }
.af-card-opt input { position:absolute; inset:0; margin:0; opacity:0; cursor:pointer; }
.af-card-opt:has(input:checked) { border-color:var(--blue); background:color-mix(in srgb,var(--blue) 5%,#fff); }
.af-card-opt:has(input:focus-visible) { box-shadow:0 0 0 3px color-mix(in srgb,var(--blue) 22%,transparent); }
fieldset[aria-invalid="true"] .af-card-opt { border-color:var(--err); }

/* checkbox (shared by cards and rows) */
.af-box { width:20px; height:20px; flex:none; box-sizing:border-box; border:1.5px solid var(--line-hover); border-radius:5px; background:#fff; position:relative; transition:background .15s, border-color .15s; }
input:checked + .af-box { background:var(--blue); border-color:var(--blue); }
input:checked + .af-box::after { content:''; position:absolute; left:5px; top:3.5px; width:7px; height:4px; border:2px solid #fff; border-top:0; border-right:0; transform:rotate(-45deg); }
.af-check { position:relative; display:flex; gap:12px; align-items:flex-start; min-height:44px; padding-top:2px; font-size:15px; line-height:22px; cursor:pointer; }
.af-check input { position:absolute; left:0; top:2px; width:20px; height:20px; margin:0; opacity:0; cursor:pointer; }
.af-check .af-box { margin-top:1px; }
.af-check input:focus-visible + .af-box { box-shadow:0 0 0 3px color-mix(in srgb,var(--blue) 25%,transparent); }
.af-check input[aria-invalid="true"] + .af-box { border-color:var(--err); }

/* buttons: one height, three styles */
.af-btn { display:inline-flex; align-items:center; justify-content:center; gap:8px; height:var(--h); padding:0 22px; box-sizing:border-box; border:1px solid transparent;
  border-radius:var(--r); font:inherit; font-size:16px; font-weight:500; line-height:1; text-decoration:none; white-space:nowrap; cursor:pointer;
  transition:background .15s, border-color .15s, color .15s; }
.af-btn:focus-visible { outline:none; box-shadow:0 0 0 3px color-mix(in srgb,var(--blue) 30%,transparent); }
.af-btn-primary { background:var(--blue); color:#fff; }
.af-btn-primary:hover { background:#0062C4; color:#fff; }
.af-btn-secondary { background:#fff; color:var(--blue); border-color:var(--line); }
.af-btn-secondary:hover { border-color:var(--blue); background:color-mix(in srgb,var(--blue) 4%,#fff); }
.af-btn-plain { background:transparent; color:var(--muted); padding:0 12px; }
.af-btn-plain:hover { background:var(--soft); color:var(--text); }
.af-btn-sm { height:36px; font-size:14px; padding:0 12px; }

/* sub-panels and misc */
.af-sub { padding:20px; border-radius:12px; background:#FAFAFC; border:1px solid #E5E5EA; }
.af-sub-head { display:flex; justify-content:space-between; align-items:center; margin:-6px 0 14px; font-size:15px; font-weight:600; }
.af-note { margin:0; padding:16px 20px; border-radius:12px; border:1px dashed var(--line); font-size:14px; color:var(--muted); }
.af-quote { margin:0; padding:16px 18px; border-radius:var(--r); background:var(--soft); font-size:16px; line-height:1.5; }
.af-banner { display:flex; gap:10px; align-items:center; padding:14px 16px; border-radius:var(--r); border:1px solid #F5C2BE; background:#FFF6F5; color:var(--err); font-size:15px; }

/* actions */
.af-actions { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px; padding:20px 24px; border-radius:16px; background:#fff; border:1px solid #E5E5EA; }
.af-actions-main { display:flex; gap:12px; margin-left:auto; }
.af-actions-note { flex-basis:100%; margin:0; font-size:13px; line-height:18px; color:var(--muted); text-align:right; }
@media (max-width:639px){
  .af-actions { flex-direction:column; align-items:stretch; padding:16px; }
  .af-actions-main { order:1; flex-direction:column-reverse; margin:0; }
  .af-actions-note { order:2; flex-basis:auto; text-align:center; }
  .af-actions > .af-btn-plain { order:3; }
  .af-actions .af-btn { width:100%; }
}

/* review dialog */
.af-dialog { width:min(640px,calc(100vw - 32px)); max-height:calc(100dvh - 40px); margin:auto; padding:0; border:0; border-radius:16px; overflow:auto; color:var(--text); background:#fff;
  box-shadow:0 24px 64px rgba(0,0,0,.24); }
.af-dialog::backdrop { background:rgba(0,0,0,.4); backdrop-filter:blur(6px); -webkit-backdrop-filter:blur(6px); }
.af-dlg-in { padding:28px; }
.af-dlg-head { display:flex; justify-content:space-between; align-items:center; gap:16px; }
.af-dlg-head h3 { margin:0; font-size:22px; line-height:1.27; font-weight:600; }
.af-dlg-sub { margin:8px 0 0; font-size:14px; line-height:1.43; color:var(--muted); }
.af-dlg-x { width:32px; height:32px; flex:none; display:grid; place-items:center; border:0; border-radius:50%; background:var(--soft); color:var(--muted); cursor:pointer; }
.af-dlg-x:hover { color:var(--text); }
.af-pre { margin:20px 0; padding:16px; max-height:46dvh; overflow:auto; white-space:pre-wrap; word-break:break-word; border-radius:var(--r); border:1px solid #E5E5EA; background:#FAFAFC;
  font:13px/1.55 ui-monospace,'SF Mono',Menlo,Consolas,monospace; }
.af-dlg-actions { display:flex; gap:12px; justify-content:flex-end; }
.af-dlg-actions .af-btn-plain { margin-right:auto; }
@media (max-width:639px){ .af-dlg-in { padding:20px; } .af-dlg-actions { flex-direction:column-reverse; } .af-dlg-actions .af-btn { width:100%; margin:0; } }

@media print {
  .af { display:block; }
  .af-card { padding:12px 0; border:0; break-inside:avoid; }
  .af-dialog { display:none; }
}
@media (prefers-reduced-motion:reduce){ .af *, .af *::after { transition:none !important; } }
`;

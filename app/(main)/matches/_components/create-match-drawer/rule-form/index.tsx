"use client";

import { getFieldValue, useFormData } from "@conform-to/react/future";
import {
  cn,
  Description,
  Disclosure,
  Drawer,
  FieldError,
  fieldErrorVariants,
  FieldGroup,
  Fieldset,
  Input,
  InputGroup,
  Label,
  ListBox,
  Radio,
  RadioGroup,
  TextField,
} from "@heroui/react";
import { useRef } from "react";
import { Button } from "@/components/button";
import { Form } from "@/components/form";
import { Select } from "@/components/select";
import {
  calcMethodLabel,
  calcMethods,
  chipRatePresetLabel,
  chipRatePresets,
  inclinePresetLabelFor3Players,
  inclinePresetLabelFor4Players,
  inclinePresetValuesFor3Players,
  inclinePresetValuesFor4Players,
  inclinesPresetsFor3Players,
  inclinesPresetsFor4Players,
  rateDescription,
  rateLabel,
  rates,
} from "@/lib/config";
import { useForm } from "@/lib/utils/form";
import {
  playersCount3DefaultValues,
  playersCount4DefaultValues,
  type RuleOutput,
  ruleSchema,
} from "./schema";

export function RuleForm({ onSubmit }: { onSubmit: (ruleData: RuleOutput) => void }) {
  const { form, fields, intent } = useForm(ruleSchema, {
    defaultValue: playersCount4DefaultValues,
    onSubmit(event, { value }) {
      event.preventDefault();
      onSubmit(value);
    },
  });

  const inclineField = fields.incline.getFieldset();
  const customInclineField = inclineField.custom.getFieldset();
  const chipRateField = fields.chipRate.getFieldset();

  const playersCount = useFormData(form.id, (fd) =>
    getFieldValue(fd, fields.playersCount.name, { type: "string" }),
  );
  const inclinePreset = useFormData(form.id, (fd) =>
    getFieldValue(fd, inclineField.presets.name, { type: "string" }),
  );
  const chipRatePreset = useFormData(form.id, (fd) =>
    getFieldValue(fd, chipRateField.preset.name, { type: "string" }),
  );

  const isCustomIncline = inclinePreset === "custom";
  const isCustomChipRate = chipRatePreset === "custom";

  const inclinePresetOptions =
    playersCount === "4"
      ? inclinesPresetsFor4Players.map((i) => ({
          value: i,
          label: inclinePresetLabelFor4Players[i],
          inclineValues: inclinePresetValuesFor4Players[i],
        }))
      : inclinesPresetsFor3Players.map((i) => ({
          value: i,
          label: inclinePresetLabelFor3Players[i],
          inclineValues: inclinePresetValuesFor3Players[i],
        }));

  const chipRatePresetOptions = chipRatePresets.map((preset) => ({
    value: preset,
    label: chipRatePresetLabel[preset],
  }));

  const disclosureContentRef = useRef<HTMLDivElement>(null);

  function handlePlayersCountChange(value: string) {
    intent.reset({
      defaultValue: value === "4" ? playersCount4DefaultValues : playersCount3DefaultValues,
    });
  }

  return (
    <Form className="contents" {...form.props}>
      <Drawer.Body className="pt-2">
        <div className="space-y-4">
          <RadioGroup
            {...fields.playersCount.radioGroupProps}
            variant="secondary"
            orientation="horizontal"
            onChange={handlePlayersCountChange}
          >
            <Label>プレイ人数</Label>
            {[
              { value: "4", label: "四麻" },
              { value: "3", label: "三麻" },
            ].map(({ value, label }) => (
              <Radio key={value} value={value}>
                <Radio.Content>
                  <Radio.Control>
                    <Radio.Indicator />
                  </Radio.Control>
                  {label}
                </Radio.Content>
              </Radio>
            ))}
          </RadioGroup>

          <RadioGroup {...fields.rate.radioGroupProps} variant="secondary">
            <Label className="mb-3">レート</Label>
            <div className="grid grid-cols-2 gap-2">
              {rates.map((rate) => (
                <OptionCard
                  key={rate}
                  value={String(rate)}
                  label={rateLabel[rate]}
                  description={rateDescription[rate] ?? undefined}
                />
              ))}
            </div>
          </RadioGroup>

          <div>
            <RadioGroup variant="secondary" {...inclineField.presets.radioGroupProps}>
              <Label className="mb-3">ウマ</Label>
              <div className="grid grid-cols-2 gap-2">
                {inclinePresetOptions.map((opt) => (
                  <OptionCard
                    key={opt.value}
                    value={opt.value}
                    label={opt.label}
                    description={opt.inclineValues ? opt.inclineValues.join(", ") : undefined}
                  />
                ))}
              </div>
            </RadioGroup>
            <Fieldset
              className={cn("mt-2 min-w-0 gap-1", {
                hidden: !isCustomIncline,
              })}
              aria-describedby={
                inclineField.custom.errors ? inclineField.custom.errorId : undefined
              }
            >
              <FieldGroup className="flex gap-1 *:mb-0 *:min-w-0 *:flex-1">
                <TextField
                  type="number"
                  variant="secondary"
                  {...customInclineField.incline1.textFieldProps}
                >
                  <Label>1着</Label>
                  <Input placeholder="0" />
                  <FieldError />
                </TextField>
                <TextField
                  type="number"
                  variant="secondary"
                  {...customInclineField.incline2.textFieldProps}
                >
                  <Label>2着</Label>
                  <Input placeholder="0" />
                  <FieldError />
                </TextField>
                <TextField
                  type="number"
                  variant="secondary"
                  {...customInclineField.incline3.textFieldProps}
                >
                  <Label>3着</Label>
                  <Input placeholder="0" />
                  <FieldError />
                </TextField>
                <TextField
                  className={cn({ hidden: playersCount === "3" })}
                  type="number"
                  variant="secondary"
                  {...customInclineField.incline4.textFieldProps}
                >
                  <Label>4着</Label>
                  <Input placeholder="0" />
                  <FieldError />
                </TextField>
              </FieldGroup>
              {inclineField.custom.errors && (
                <span
                  className={fieldErrorVariants()}
                  data-visible
                  id={inclineField.custom.errorId}
                >
                  {inclineField.custom.errors.join("\n")}
                </span>
              )}
            </Fieldset>
          </div>

          <div>
            <RadioGroup variant="secondary" {...chipRateField.preset.radioGroupProps}>
              <Label className="mb-3">チップ</Label>
              <div className="grid grid-cols-2 gap-2">
                {chipRatePresetOptions.map((opt) => (
                  <OptionCard key={opt.value} value={opt.value} label={opt.label} />
                ))}
              </div>
            </RadioGroup>
            <TextField
              className={cn("mt-2", { hidden: !isCustomChipRate })}
              type="number"
              variant="secondary"
              {...chipRateField.custom.textFieldProps}
            >
              <Label>カスタム</Label>
              <InputGroup>
                <InputGroup.Input placeholder="0" />
                <InputGroup.Suffix>円</InputGroup.Suffix>
              </InputGroup>
              <FieldError />
            </TextField>
          </div>

          <Disclosure>
            <Disclosure.Heading className="flex justify-end">
              <Button
                slot="trigger"
                size="sm"
                variant="outline"
                onPress={() => {
                  setTimeout(() => {
                    disclosureContentRef.current?.scrollIntoView({
                      behavior: "smooth",
                      block: "nearest",
                    });
                  }, 150);
                }}
              >
                詳細設定
                <Disclosure.Indicator />
              </Button>
            </Disclosure.Heading>
            <Disclosure.Content ref={disclosureContentRef}>
              <div className="space-y-3 px-1">
                <TextField
                  type="number"
                  variant="secondary"
                  {...fields.crackBoxBonus.textFieldProps}
                >
                  <Label>飛び賞</Label>
                  <InputGroup>
                    <InputGroup.Input />
                    <InputGroup.Suffix>点</InputGroup.Suffix>
                  </InputGroup>
                  <FieldError />
                </TextField>
                <TextField
                  type="number"
                  variant="secondary"
                  {...fields.defaultPoints.textFieldProps}
                >
                  <Label>持ち点</Label>
                  <InputGroup>
                    <InputGroup.Input />
                    <InputGroup.Suffix>点</InputGroup.Suffix>
                  </InputGroup>
                  <FieldError />
                </TextField>
                <TextField
                  type="number"
                  variant="secondary"
                  {...fields.defaultCalcPoints.textFieldProps}
                >
                  <Label>オカ</Label>
                  <InputGroup>
                    <InputGroup.Input />
                    <InputGroup.Suffix>点</InputGroup.Suffix>
                  </InputGroup>
                  <FieldError />
                </TextField>
                <Select variant="secondary" {...fields.calcMethod.selectProps}>
                  <Label>計算</Label>
                  <Select.Trigger>
                    <Select.Value />
                    <Select.Indicator />
                  </Select.Trigger>
                  <Select.Popover>
                    <ListBox>
                      {calcMethods.map((calcMethod) => (
                        <ListBox.Item
                          key={calcMethod}
                          id={calcMethod}
                          textValue={calcMethodLabel[calcMethod]}
                        >
                          {calcMethodLabel[calcMethod]}
                          <ListBox.ItemIndicator />
                        </ListBox.Item>
                      ))}
                    </ListBox>
                  </Select.Popover>
                  <FieldError />
                </Select>
              </div>
            </Disclosure.Content>
          </Disclosure>
        </div>
      </Drawer.Body>
      <Drawer.Footer>
        <Button variant="ghost" slot="close">
          キャンセル
        </Button>
        <Button variant="primary" type="submit">
          プレイヤー選択へ
        </Button>
      </Drawer.Footer>
    </Form>
  );
}

function OptionCard({
  value,
  label,
  description,
}: {
  value: string;
  label: string;
  description?: string;
}) {
  return (
    <Radio value={value} className="m-0">
      <Radio.Content className="h-12 w-full rounded-xl border px-2 data-[selected=true]:border-accent data-[selected=true]:bg-accent/10">
        <Radio.Control>
          <Radio.Indicator />
        </Radio.Control>
        <div className="flex flex-col gap-0.5">
          <span>{label}</span>
          {description && <Description className="text-[10px]">{description}</Description>}
        </div>
      </Radio.Content>
    </Radio>
  );
}

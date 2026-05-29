<script setup lang="ts">
import { reactive, watch } from 'vue'

interface FieldOption {
  label: string
  value: string | number | boolean
}

interface Field {
  prop: string
  label: string
  type: 'input' | 'select' | 'date' | 'daterange' | 'datetime' | 'datetimerange' | 'number' | 'textarea'
  placeholder?: string
  options?: FieldOption[]
  defaultValue?: any
  multiple?: boolean
  clearable?: boolean
  disabled?: boolean
}

interface Props {
  fields: Field[]
  modelValue?: Record<string, any>
  inline?: boolean
  labelWidth?: string
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: () => ({}),
  inline: true,
  labelWidth: '80px'
})

const emit = defineEmits<{
  (e: 'search', data: Record<string, any>): void
  (e: 'reset'): void
  (e: 'update:modelValue', data: Record<string, any>): void
}>()

const formData = reactive<Record<string, any>>({})

const initFormData = () => {
  props.fields.forEach((field) => {
    formData[field.prop] = props.modelValue[field.prop] ?? field.defaultValue ?? ''
  })
}

initFormData()

watch(
  () => props.modelValue,
  (val) => {
    Object.assign(formData, val)
  },
  { deep: true }
)

const handleSearch = () => {
  const data = { ...formData }
  emit('update:modelValue', data)
  emit('search', data)
}

const handleReset = () => {
  props.fields.forEach((field) => {
    formData[field.prop] = field.defaultValue ?? ''
  })
  emit('reset')
}

const handleInput = (prop: string, value: any) => {
  formData[prop] = value
  emit('update:modelValue', { ...formData })
}
</script>

<template>
  <el-form :inline="inline" :label-width="labelWidth" class="base-search-form">
    <el-form-item
      v-for="field in fields"
      :key="field.prop"
      :label="field.label"
    >
      <el-input
        v-if="field.type === 'input'"
        v-model="formData[field.prop]"
        :placeholder="field.placeholder || `请输入${field.label}`"
        :clearable="field.clearable ?? true"
        :disabled="field.disabled"
        @input="handleInput(field.prop, formData[field.prop])"
      />

      <el-input
        v-if="field.type === 'textarea'"
        v-model="formData[field.prop]"
        type="textarea"
        :placeholder="field.placeholder || `请输入${field.label}`"
        :rows="3"
        :clearable="field.clearable ?? true"
        :disabled="field.disabled"
        @input="handleInput(field.prop, formData[field.prop])"
      />

      <el-input-number
        v-if="field.type === 'number'"
        v-model="formData[field.prop]"
        :placeholder="field.placeholder || `请输入${field.label}`"
        :clearable="field.clearable ?? true"
        :disabled="field.disabled"
        @change="(val) => handleInput(field.prop, val)"
      />

      <el-select
        v-if="field.type === 'select'"
        v-model="formData[field.prop]"
        :placeholder="field.placeholder || `请选择${field.label}`"
        :multiple="field.multiple"
        :clearable="field.clearable ?? true"
        :disabled="field.disabled"
        @change="(val) => handleInput(field.prop, val)"
      >
        <el-option
          v-for="option in field.options"
          :key="option.value"
          :label="option.label"
          :value="option.value"
        />
      </el-select>

      <el-date-picker
        v-if="field.type === 'date'"
        v-model="formData[field.prop]"
        type="date"
        :placeholder="field.placeholder || `请选择${field.label}`"
        :clearable="field.clearable ?? true"
        :disabled="field.disabled"
        value-format="YYYY-MM-DD"
        @change="(val) => handleInput(field.prop, val)"
      />

      <el-date-picker
        v-if="field.type === 'daterange'"
        v-model="formData[field.prop]"
        type="daterange"
        range-separator="至"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        :clearable="field.clearable ?? true"
        :disabled="field.disabled"
        value-format="YYYY-MM-DD"
        @change="(val) => handleInput(field.prop, val)"
      />

      <el-date-picker
        v-if="field.type === 'datetime'"
        v-model="formData[field.prop]"
        type="datetime"
        :placeholder="field.placeholder || `请选择${field.label}`"
        :clearable="field.clearable ?? true"
        :disabled="field.disabled"
        value-format="YYYY-MM-DD HH:mm:ss"
        @change="(val) => handleInput(field.prop, val)"
      />

      <el-date-picker
        v-if="field.type === 'datetimerange'"
        v-model="formData[field.prop]"
        type="datetimerange"
        range-separator="至"
        start-placeholder="开始时间"
        end-placeholder="结束时间"
        :clearable="field.clearable ?? true"
        :disabled="field.disabled"
        value-format="YYYY-MM-DD HH:mm:ss"
        @change="(val) => handleInput(field.prop, val)"
      />
    </el-form-item>

    <el-form-item>
      <el-button type="primary" @click="handleSearch">搜索</el-button>
      <el-button @click="handleReset">重置</el-button>
    </el-form-item>
  </el-form>
</template>

<style lang="scss" scoped>
.base-search-form {
  padding: 16px;
  background: #fff;
  border-radius: 4px;
  margin-bottom: 16px;
}
</style>

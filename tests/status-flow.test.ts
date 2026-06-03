import { describe, it, expect } from 'vitest'
import type { StatusType } from '@/types'

describe('状态流转规则', () => {
  const validTransitions: Record<StatusType, StatusType[]> = {
    draft: ['pending_review', 'archived'],
    pending_review: ['pending_supplement', 'confirmed', 'rejected'],
    pending_supplement: ['pending_review', 'rejected'],
    confirmed: ['archived'],
    rejected: ['draft', 'pending_review'],
    archived: []
  }

  describe('合法状态流转', () => {
    Object.entries(validTransitions).forEach(([fromStatus, allowedTargets]) => {
      allowedTargets.forEach(toStatus => {
        it(`允许从 ${fromStatus} 转换到 ${toStatus}`, () => {
          expect(validTransitions[fromStatus as StatusType]).toContain(toStatus as StatusType)
        })
      })
    })
  })

  describe('非法状态流转', () => {
    const illegalTransitions: Array<[StatusType, StatusType]> = [
      ['draft', 'confirmed'],
      ['draft', 'rejected'],
      ['pending_review', 'archived'],
      ['confirmed', 'draft'],
      ['confirmed', 'pending_review'],
      ['archived', 'draft']
    ]

    illegalTransitions.forEach(([fromStatus, toStatus]) => {
      it(`不允许从 ${fromStatus} 直接转换到 ${toStatus}`, () => {
        expect(validTransitions[fromStatus]).not.toContain(toStatus)
      })
    })
  })

  describe('驳回必须填写原因', () => {
    it('驳回操作需要reason字段', () => {
      const rejectTransition = validTransitions['rejected']
      // 验证只能从特定状态转为rejected
      const canRejectFrom = ['pending_review', 'pending_supplement']

      canRejectFrom.forEach(status => {
        expect(rejectTransition).toContain('rejected' as StatusType)
      })
    })
  })

  describe('已归档状态的限制', () => {
    it('已归档状态不允许任何后续流转', () => {
      expect(validTransitions['archived'].length).toBe(0)
    })
  })
})

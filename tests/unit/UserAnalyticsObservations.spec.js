import { reactive } from 'vue'
import { shallowMount } from '@vue/test-utils'

const longComment =
  'The checkout button was hard to locate on the first screen because the contrast was too low against the background. Overall the flow works, but clearer labels would help.'

const mockStore = reactive({
  state: {
    Tests: {
      Test: {
        testStructure: {
          preTest: [],
          userTasks: [
            { taskName: 'Task 1', taskType: 'no-answer' },
            { taskName: 'Task 2', taskType: 'no-answer' },
          ],
        },
      },
    },
    Answer: { testAnswerDocument: { id: 'answers-1' } },
  },
  getters: {
    test: { answersDocId: 'answers-1' },
    visibleUserAnswers: {
      u1: {
        userDocId: 'u1',
        fullName: 'Test Participant',
        tasks: {
          0: {
            completed: true,
            taskTime: 12000,
            taskObservations: longComment,
          },
          1: {
            completed: true,
            taskTime: 5000,
            taskObservations: 'Quick note',
          },
        },
      },
    },
  },
})

jest.mock('vuex', () => ({ useStore: () => mockStore }))
jest.mock('vue-router', () => ({
  useRoute: () => ({ query: {} }),
  useRouter: () => ({ replace: jest.fn(() => Promise.resolve()) }),
}))
jest.mock('vue-i18n', () => ({ useI18n: () => ({ t: (key) => key }) }))
jest.mock(
  '@/ux/UserTest/components/dialogs/SessionAnalyticsDialog.vue',
  () => ({ name: 'SessionAnalyticsDialog', render: () => null }),
)
jest.mock(
  '@/ux/UserTest/components/UnmoderatedTestAnalytics/TaskDetailsModal.vue',
  () => ({ name: 'TaskDetailsModal', render: () => null }),
)

const UserAnalytics =
  require('@/ux/UserTest/components/UnmoderatedTestAnalytics/UserAnalytics.vue').default

const mountView = () =>
  shallowMount(UserAnalytics, {
    global: {
      mocks: { $t: (key) => key },
      stubs: { SessionAnalyticsDialog: true, TaskDetailsModal: true },
    },
  })

describe('UserAnalytics long task observations', () => {
  it('flags long observations and opens the full comment dialog', () => {
    const wrapper = mountView()
    const participantRow = wrapper.vm.tableData[0]

    wrapper.vm.viewAnswers(participantRow)
    const rows = wrapper.vm.taskSummaryRows

    expect(rows[0].hasLongObservation).toBe(true)
    expect(rows[0].observationPreview).toBe(longComment)
    expect(rows[1].hasLongObservation).toBe(false)

    wrapper.vm.openObservationDialog(rows[0])
    expect(wrapper.vm.showObservationDialog).toBe(true)
    expect(wrapper.vm.selectedObservation.observationPreview).toBe(longComment)
  })
})
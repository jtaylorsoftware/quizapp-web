import React from 'react'
import { Routes, Route } from 'react-router-dom'

import Register from 'components/user/Register'
import Login from 'components/user/Login'

import QuizEditor from 'components/quiz/editor/QuizEditor'
import Dashboard from 'components/user/dashboard/Dashboard'
import UserQuizzes from 'components/user/dashboard/UserQuizzes'
import UserResults from 'components/user/dashboard/UserResults'
import Profile from 'components/user/profile/Profile'
import QuizResult from 'components/quiz/result/QuizResult'
import QuizResultList from 'components/quiz/result/QuizResultList'
import QuizAnswerForm from 'components/quiz/answerform/QuizAnswerForm'
import QuizCreator from 'components/quiz/editor/QuizCreator'
import ErrorPage from 'components/errors/ErrorPage'

import AlertBar from './AlertBar'
import Navbar from './Navbar'
import Landing from './Landing'
import RequireAuth from 'components/routing/RequireAuth'
import RequireRole from 'components/routing/RequireRole'

const App = () => {
  return (
    <>
      <Navbar />
      <AlertBar />
      <Routes>
        <Route path='/' element={<Landing />} />
        <Route path='/register' element={<Register />} />
        <Route path='/login' element={<Login />} />
        <Route
          path='/dashboard'
          element={
            <RequireAuth redirectTo={'/login'}>
              <Dashboard />
            </RequireAuth>
          }
        />
        <Route
          path='/profile'
          element={
            <RequireAuth redirectTo={'/login'}>
              <Profile />
            </RequireAuth>
          }
        />
        <Route
          path='/quizzes'
          element={
            <RequireAuth redirectTo={'/login'}>
              <RequireRole allowedRoles={['teacher']}>
                <UserQuizzes />
              </RequireRole>
            </RequireAuth>
          }
        />
        <Route
          path='/results'
          element={
            <RequireAuth redirectTo={'/login'}>
              <RequireRole allowedRoles={['student']}>
                <UserResults />
              </RequireRole>
            </RequireAuth>
          }
        />
        <Route
          path='/quizzes/create'
          element={
            <RequireAuth redirectTo={'/login'}>
              <RequireRole allowedRoles={['teacher']}>
                <QuizCreator />
              </RequireRole>
            </RequireAuth>
          }
        />
        <Route
          path='/quizzes/:id/edit'
          element={
            <RequireAuth redirectTo={'/login'}>
              <RequireRole allowedRoles={['teacher']}>
                <QuizEditor />
              </RequireRole>
            </RequireAuth>
          }
        />
        <Route
          path='/quizzes/:id/form'
          element={
            <RequireAuth redirectTo={'/login'}>
              <QuizAnswerForm />
            </RequireAuth>
          }
        />
        <Route
          path='/quizzes/:id/results'
          element={
            <RequireAuth redirectTo={'/login'}>
              <RequireRole allowedRoles={['teacher']}>
                <QuizResultList />
              </RequireRole>
            </RequireAuth>
          }
        />
        <Route
          path='/quizzes/:id/results/:userId'
          element={
            <RequireAuth redirectTo={'/login'}>
              <QuizResult />
            </RequireAuth>
          }
        />

        <Route path='*' element={<ErrorPage status={404} />} />
      </Routes>
    </>
  )
}

export default App

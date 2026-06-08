import React, { useState } from "react";
import { Card, Form, Button, Input, Checkbox, message, Typography } from "antd";
import {
  UserOutlined,
  LockOutlined,
  PhoneOutlined,
  IdcardOutlined,
} from "@ant-design/icons";
import { useNavigate, Navigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Login } from "@/redux/slices/login";
import { getToken } from "@/utils/token";
import { register } from "@/api/login";
import { fetchUserInfo } from "@/redux/slices/user";

import "./index.scss";

const { Title, Text, Link } = Typography;

const AuthPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);

  if (getToken()) {
    return <Navigate to="/home" replace />;
  }

  const onLoginFinish = async (values) => {
    setLoading(true);
    try {
      await Login({
        username: values.username,
        password: values.password,
        status: 0,
      });

      await dispatch(fetchUserInfo()).unwrap();

      message.success("Вход выполнен успешно, добро пожаловать!");
      navigate("/home");
    } catch (error) {
      console.error("Ошибка входа:", error);
    } finally {
      setLoading(false);
    }
  };

  const onRegisterFinish = async (values) => {
    const { confirmPassword, ...registerData } = values;
    setLoading(true);
    try {
      await register(registerData);
      setTimeout(() => {
        message.success("Регистрация успешна! Пожалуйста, войдите в систему");
        setIsLogin(true);
        setLoading(false);
      }, 1000);
    } catch (error) {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-mask"></div>
      <Card
        className={`auth-container ${isLogin ? "login-mode" : "register-mode"}`}
        bordered={false}
      >
        <div className="auth-header">
          <Title level={3} className="title">
            {isLogin ? "Добро пожаловать в систему" : "Создать новый аккаунт"}
          </Title>
          <Text type="secondary">
            {isLogin
              ? "С возвращением! Войдите в свой аккаунт."
              : "Присоединяйтесь к нам! Создайте аккаунт прямо сейчас."}
          </Text>
        </div>

        {isLogin && (
          <Form
            name="loginForm"
            onFinish={onLoginFinish}
            initialValues={{ remember: true }}
            size="large"
          >
            <Form.Item
              name="username"
              rules={[{ required: true, message: "Введите логин" }]}
            >
              <Input
                prefix={<UserOutlined />}
                placeholder="Имя пользователя/аккаунт"
                maxLength={20}
              />
            </Form.Item>

            <Form.Item
              name="password"
              rules={[{ required: true, message: "Введите пароль" }]}
            >
              <Input.Password
                prefix={<LockOutlined />}
                placeholder="Пароль"
                maxLength={20}
              />
            </Form.Item>

            <div className="auth-actions">
              <Form.Item name="remember" valuePropName="checked" noStyle>
                <Checkbox>Запомнить меня</Checkbox>
              </Form.Item>
              <Link className="forgot-pwd">Забыли пароль?</Link>
            </div>

            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                block
                loading={loading}
                className="submit-btn"
              >
                Войти
              </Button>
            </Form.Item>

            <div className="toggle-text">
              Нет аккаунта?{" "}
              <Link onClick={() => setIsLogin(false)}>Зарегистрируйтесь</Link>
            </div>
          </Form>
        )}

        {!isLogin && (
          <Form
            name="registerForm"
            onFinish={onRegisterFinish}
            size="large"
            validateTrigger={["onBlur", "onChange"]}
          >
            <Form.Item
              name="userName"
              rules={[{ required: true, message: "Укажите имя пользователя" }]}
            >
              <Input
                prefix={<UserOutlined />}
                placeholder="Имя пользователя (для входа)"
                maxLength={20}
              />
            </Form.Item>

            <Form.Item
              name="nickName"
              rules={[{ required: true, message: "Укажите никнейм" }]}
            >
              <Input
                prefix={<IdcardOutlined />}
                placeholder="Никнейм/Отображаемое имя"
                maxLength={20}
              />
            </Form.Item>

            <Form.Item
              name="phonenumber"
              rules={[
                { required: true, message: "Введите номер телефона" },
                {
                  pattern: /^1[3-9]\d{9}$/,
                  message: "Неверный формат телефона",
                },
              ]}
            >
              <Input
                prefix={<PhoneOutlined />}
                placeholder="Номер телефона"
                maxLength={11}
              />
            </Form.Item>

            <Form.Item
              name="password"
              rules={[
                { required: true, message: "Введите пароль" },
                {
                  min: 6,
                  message: "Пароль должен содержать не менее 6 символов",
                },
              ]}
            >
              <Input.Password
                prefix={<LockOutlined />}
                placeholder="Придумайте пароль"
                maxLength={20}
              />
            </Form.Item>

            <Form.Item
              name="confirmPassword"
              dependencies={["password"]}
              rules={[
                { required: true, message: "Подтвердите пароль" },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue("password") === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(
                      new Error("Введенные пароли не совпадают!"),
                    );
                  },
                }),
              ]}
            >
              <Input.Password
                prefix={<LockOutlined />}
                placeholder="Подтвердите пароль"
                maxLength={20}
              />
            </Form.Item>

            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                block
                loading={loading}
                className="submit-btn"
              >
                Зарегистрироваться
              </Button>
            </Form.Item>

            <div className="toggle-text">
              Уже есть аккаунт?{" "}
              <Link onClick={() => setIsLogin(true)}>Вернуться ко входу</Link>
            </div>
          </Form>
        )}
      </Card>
    </div>
  );
};

export default AuthPage;

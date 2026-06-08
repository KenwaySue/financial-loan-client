import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, Form, Input, Button, Radio, Upload, message, Spin } from "antd";
import { LoadingOutlined, PlusOutlined } from "@ant-design/icons";
import { useSelector, useDispatch } from "react-redux";

import { updateUser } from "@/api/login";
import { getToken } from "@/utils/token";
import { Logout } from "@/redux/slices/login";
import {
  setUserInfo,
  setUserPermissions,
  setUserRoles,
} from "@/redux/slices/user";

import "./index.scss";

const Profile = () => {
  const [form] = Form.useForm();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const userInfo = useSelector((state) => state.user.userInfo);
  const [loading, setLoading] = useState(false);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState("");

  useEffect(() => {
    if (userInfo) {
      form.setFieldsValue({
        nickName: userInfo.nickName,
        phonenumber: userInfo.phonenumber,
        email: userInfo.email,
        sex: userInfo.sex ?? "1",
        avatar: userInfo.avatar,
        userName: userInfo.userName,
        userid: userInfo.userId,
      });
      setImageUrl(userInfo.avatar);
    }
  }, [userInfo, form]);

  const beforeUpload = (file) => {
    const isJpgOrPng =
      file.type === "image/jpeg" ||
      file.type === "image/png" ||
      file.type === "image/jpg";
    if (!isJpgOrPng) {
      message.error(
        "Неверный формат! Загрузите изображение в формате JPG или PNG.",
      );
      return Upload.LIST_IGNORE;
    }
    const isLt5M = file.size / 1024 / 1024 < 5;
    if (!isLt5M) {
      message.error("Размер загружаемого аватара не должен превышать 5 МБ!");
      return Upload.LIST_IGNORE;
    }
    return true;
  };

  const handleUploadChange = (info) => {
    if (info.file.status === "uploading") {
      setUploadLoading(true);
      return;
    }
    if (info.file.status === "done") {
      const res = info.file.response;
      setUploadLoading(false);
      if (res && res.code === 200) {
        message.success("Аватар успешно загружен!");
        const serverFilePath = res.fileName || res.url;
        form.setFieldValue("avatar", serverFilePath);
        setImageUrl(res.url || serverFilePath);
      } else {
        message.error(res.msg || "Ошибка загрузки, попробуйте еще раз");
      }
    } else if (info.file.status === "error") {
      setUploadLoading(false);
      message.error("Не удалось отправить файл на сервер");
    }
  };

  const uploadButton = (
    <div>
      {uploadLoading ? <LoadingOutlined /> : <PlusOutlined />}
      <div style={{ marginTop: 8 }}>Загрузить</div>
    </div>
  );

  const onFinish = async (values) => {
    setLoading(true);
    try {
      await updateUser({
        ...values,
        userName: userInfo.userName,
        userId: userInfo.userId,
      });

      message.success("Настройки успешно сохранены!");
      Logout();
      dispatch(setUserInfo(null));
      dispatch(setUserRoles([]));
      dispatch(setUserPermissions([]));
      navigate("/login");
    } catch (error) {
      console.error("Ошибка сохранения профиля", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="profile-page">
      <Card
        title="Личный кабинет (Профиль)"
        className="profile-card"
        bordered={false}
      >
        <Spin spinning={loading}>
          <Form
            form={form}
            layout="vertical"
            onFinish={onFinish}
            autoComplete="off"
            className="profile-form"
          >
            <Form.Item name="avatar" hidden>
              <Input />
            </Form.Item>

            <div className="avatar-upload-container">
              <Upload
                name="file"
                listType="picture-circle"
                className="avatar-uploader"
                showUploadList={false}
                action={process.env.REACT_APP_BASE_API + "/common/upload"}
                headers={{ Authorization: "Bearer " + getToken() }}
                beforeUpload={beforeUpload}
                onChange={handleUploadChange}
              >
                {imageUrl ? (
                  <img src={imageUrl} alt="avatar" className="avatar-image" />
                ) : (
                  uploadButton
                )}
              </Upload>
              <div className="avatar-tip">
                Поддерживаются форматы JPG/PNG, размер не более 5 МБ
              </div>
            </div>

            <div className="form-grid">
              <Form.Item
                label="Никнейм (Отображаемое имя)"
                name="nickName"
                rules={[{ required: true, message: "Обязательное поле!" }]}
              >
                <Input
                  placeholder="Ваш псевдоним"
                  maxLength={30}
                  size="large"
                />
              </Form.Item>

              <Form.Item
                label="Номер телефона"
                name="phonenumber"
                rules={[
                  { required: true, message: "Введите номер мобильного!" },
                  {
                    pattern: /^1[3-9]\d{9}$/,
                    message: "Неправильный формат номера",
                  },
                ]}
              >
                <Input
                  placeholder="Введите номер телефона"
                  maxLength={11}
                  size="large"
                />
              </Form.Item>

              <Form.Item
                label="Адрес электронной почты"
                name="email"
                rules={[
                  { type: "email", message: "Введите действительный email!" },
                ]}
              >
                <Input placeholder="Укажите email" size="large" />
              </Form.Item>

              <Form.Item label="Пол" name="sex">
                <Radio.Group size="large">
                  <Radio value={"0"}>Мужской</Radio>
                  <Radio value={"1"}>Женский</Radio>
                </Radio.Group>
              </Form.Item>
            </div>

            <Form.Item className="submit-action">
              <Button
                type="primary"
                htmlType="submit"
                size="large"
                className="save-btn"
              >
                Сохранить изменения
              </Button>
            </Form.Item>
          </Form>
        </Spin>
      </Card>
    </div>
  );
};

export default Profile;

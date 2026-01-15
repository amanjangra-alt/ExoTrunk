import { Modal, Row, Divider } from 'antd';
import { Button } from '@exotel/uinix';
import { useNavigate } from 'react-router-dom';

export default function ExotrunkCancelModal({ visible, onCancel }) {
    const navigate = useNavigate();
    
    return (
        <Modal
            className="templateCancelModal"
            footer={
                <Row className="buttonRows">
                    <div className="sampleButton"></div>
                    <Button
                        type="primary-negative"
                        label="CONFIRM"
                        onClick={() => navigate('/exotrunk')}
                    />
                    <Button
                        type="secondary outlined"
                        label="CANCEL"
                        onClick={onCancel}
                    />
                </Row>
            }
            closable={false}
            centered
            onOk={onCancel}
            onCancel={onCancel}
            visible={visible}
            width={'557px'}
            height={'379px'}
        >
            <p className="headingCancelTemplate">
                Are you sure you want to leave this page?
            </p>
            <Divider />
            <p className="subtextCancelTemplate">
                All the details entered will not be saved once you leave this
                page. Do you still wish to leave?
            </p>
        </Modal>
    );
}
